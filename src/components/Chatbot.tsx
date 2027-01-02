"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { LuArrowUpRight, LuCheck, LuMail, LuSend, LuX } from "react-icons/lu";
import {
  chatTopics,
  inferServiceFromMessages,
  solWelcomeMessage,
  type ContactBudgetValue,
  type ContactServiceValue,
  type SolChatMessage as ChatMessage,
  type SolChatResponse,
} from "@/lib/chatbot";
import { SolAvatar } from "@/components/SolHeaderAvatar";
import SolLauncher from "@/components/SolLauncher";
import styles from "./Chatbot.module.scss";

interface ChatSource {
  title: string;
  url: string;
}

function sanitizeSources(raw: unknown): ChatSource[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const safe: ChatSource[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const title =
      typeof (item as { title?: unknown }).title === "string"
        ? (item as { title: string }).title.trim().slice(0, 120)
        : "";
    const url =
      typeof (item as { url?: unknown }).url === "string"
        ? (item as { url: string }).url.trim()
        : "";
    if (
      !title ||
      !url.startsWith("/") ||
      url.startsWith("//") ||
      /^\/[\\]|[\r\n]/.test(url) ||
      seen.has(url)
    ) {
      continue;
    }
    seen.add(url);
    safe.push({ title, url });
    if (safe.length >= 5) break;
  }
  return safe.length > 0 ? safe : undefined;
}

interface ChatbotProps {
  onEnquire: (message: string) => void;
  onlineContactAvailable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const SERVICE_OPTIONS: Array<{ value: ContactServiceValue; label: string }> = [
  { value: "web-development", label: "Website development" },
  { value: "mobile-app-development", label: "Application development" },
  { value: "ui-ux-design", label: "Brand & UI/UX design" },
  { value: "digital-marketing", label: "Digital marketing" },
  { value: "seo-services", label: "SEO services" },
  { value: "other", label: "AI, ERP/CRM, Registration & Other" },
];

const BUDGET_OPTIONS: Array<{ value: ContactBudgetValue; label: string }> = [
  { value: "not-sure", label: "Let’s figure it out" },
  { value: "under-25k", label: "Under ₹25,000" },
  { value: "25k-50k", label: "₹25,000–₹50,000" },
  { value: "50k-100k", label: "₹50,000–₹1,00,000" },
  { value: "100k-300k", label: "₹1,00,000–₹3,00,000" },
  { value: "over-300k", label: "₹3,00,000+" },
];

export default function Chatbot({
  onEnquire,
  onlineContactAvailable = true,
  open: controlledOpen,
  onOpenChange,
}: ChatbotProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([solWelcomeMessage]);
  const [topics, setTopics] = useState<string[]>(chatTopics);
  const [handoffBrief, setHandoffBrief] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);

  // In-chat email composer state
  const [emailOpen, setEmailOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderCompany, setSenderCompany] = useState("");
  const [selectedService, setSelectedService] =
    useState<ContactServiceValue>("other");
  const [selectedBudget, setSelectedBudget] =
    useState<ContactBudgetValue>("not-sure");
  const [emailBody, setEmailBody] = useState("");
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "sending" | "sent" | "error" | "draft"
  >("idle");
  const [emailError, setEmailError] = useState("");
  const [draftMailto, setDraftMailto] = useState("");
  const submissionRef = useRef<{ payload: string; id: string } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  function setOpen(next: boolean) {
    if (onOpenChange) onOpenChange(next);
    else setInternalOpen(next);
  }

  useEffect(() => {
    if (open && !emailOpen) inputRef.current?.focus();
  }, [open, emailOpen]);

  useEffect(() => {
    if (open && logRef.current)
      logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, thinking, handoffBrief, emailOpen, emailStatus, open]);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  function buildDefaultBrief(
    currentMessages: ChatMessage[],
    brief?: string | null,
  ) {
    if (brief?.trim()) return brief.trim();
    const questions = currentMessages
      .filter((m) => m.role === "user")
      .slice(-4)
      .map((m) => `- ${m.text}`);
    return questions.length
      ? `Project brief from Sol chat:\n${questions.join("\n")}`
      : "I'd like to discuss how Solutioneers can help my business grow.";
  }

  function openEmailComposer(
    currentMessages: ChatMessage[] = messages,
    brief: string | null = handoffBrief,
  ) {
    const start = currentMessages.findLastIndex(
      (m) => m.role === "user" && m.text === "Plan my project",
    );
    setSelectedService(
      inferServiceFromMessages(currentMessages.slice(Math.max(0, start))),
    );
    setEmailBody(
      (prev) => prev.trim() || buildDefaultBrief(currentMessages, brief),
    );
    setEmailStatus("idle");
    setEmailError("");
    setEmailOpen(true);
  }

  async function ask(question: string) {
    const trimmed = question.trim().slice(0, 500);
    if (!trimmed || thinking) return;

    const nextHistory: ChatMessage[] = [
      ...messages.slice(-14),
      { role: "user", text: trimmed },
    ];
    if (trimmed === "Plan my project") {
      setHandoffBrief(null);
      setEmailBody("");
      setEmailOpen(false);
    }
    setMessages(nextHistory);
    setInput("");
    setThinking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map(({ role, text }) => ({ role, text })),
        }),
      });

      const data = (await response.json()) as Partial<SolChatResponse>;
      if (typeof data.reply === "string" && data.reply.trim()) {
        const sources = sanitizeSources(data.sources);
        const updatedMessages: ChatMessage[] = [
          ...nextHistory.slice(-26),
          {
            role: "assistant",
            text: data.reply.trim(),
            ...(sources ? { sources } : {}),
          },
        ];
        setMessages(updatedMessages);
        setTopics(
          data.suggestedTopics?.length ? data.suggestedTopics : chatTopics,
        );
        if (data.handoffBrief) setHandoffBrief(data.handoffBrief);
        if (data.openEmailForm) {
          openEmailComposer(updatedMessages, data.handoffBrief ?? handoffBrief);
        }
      } else {
        throw new Error("Unexpected response");
      }
    } catch {
      const fallback: SolChatResponse = await import("@/lib/sol-guide")
        .then(({ getSolFallbackReply }) => getSolFallbackReply(nextHistory))
        .catch(() => ({
          reply: "I couldn’t connect. Please try again.",
          suggestedTopics: chatTopics,
        }));
      const updatedMessages: ChatMessage[] = [
        ...nextHistory.slice(-26),
        { role: "assistant", text: fallback.reply },
      ];
      setMessages(updatedMessages);
      if (fallback.suggestedTopics?.length) setTopics(fallback.suggestedTopics);
      if (fallback.handoffBrief) setHandoffBrief(fallback.handoffBrief);
      if (fallback.openEmailForm) {
        openEmailComposer(
          updatedMessages,
          fallback.handoffBrief ?? handoffBrief,
        );
      }
    } finally {
      setThinking(false);
      if (!emailOpen) inputRef.current?.focus();
    }
  }

  function handleInlinePromptSubmit(text: string) {
    setOpen(true);
    void ask(text);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(input);
  }

  function prepareMailtoFallback() {
    const serviceLabel =
      SERVICE_OPTIONS.find((s) => s.value === selectedService)?.label ||
      selectedService;
    const budgetLabel =
      BUDGET_OPTIONS.find((b) => b.value === selectedBudget)?.label ||
      selectedBudget;
    const subject = `Solutioneers enquiry via Sol: ${serviceLabel}`;
    const body = `Name: ${senderName}\nEmail: ${senderEmail}\nCompany: ${senderCompany || "Not provided"}\nService: ${serviceLabel}\nBudget: ${budgetLabel}\n\n${emailBody}`;
    setDraftMailto(
      `mailto:info@solutioneers.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
    setEmailStatus("draft");
  }

  async function sendEmailFromChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (emailStatus === "sending") return;

    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = emailBody.trim();
    if (!cleanName || !cleanEmail || !cleanMessage) return;

    if (!onlineContactAvailable) {
      prepareMailtoFallback();
      return;
    }

    const payloadObj = {
      name: cleanName,
      email: cleanEmail,
      company: senderCompany.trim(),
      service: selectedService,
      budget: selectedBudget,
      message: cleanMessage,
    };
    const payloadStr = JSON.stringify(payloadObj);
    if (submissionRef.current?.payload !== payloadStr) {
      submissionRef.current = { payload: payloadStr, id: crypto.randomUUID() };
    }

    setEmailStatus("sending");
    setEmailError("");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(
        process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "/api/contact",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payloadObj,
            submissionId: submissionRef.current.id,
          }),
          signal: controller.signal,
        },
      );
      const result = (await response.json()) as {
        success?: boolean;
        code?: string;
        error?: string;
      };

      if (result.code === "CONTACT_NOT_CONFIGURED") {
        prepareMailtoFallback();
        return;
      }

      if (!response.ok || !result.success) {
        setEmailError(
          result.error ||
            "Email delivery is temporarily unavailable. Please try again or email info@solutioneers.in.",
        );
        setEmailStatus("error");
        return;
      }

      submissionRef.current = null;
      setEmailStatus("sent");
      setEmailOpen(false);
      setHandoffBrief(null);
      setEmailBody("");
      setMessages((prev) => [
        ...prev.slice(-26),
        {
          role: "assistant",
          text: `Done! I just sent your note over to the team and dropped a copy in your inbox at ${cleanEmail}. We’ll get back to you very soon 🙌`,
        },
      ]);
    } catch {
      setEmailError(
        "Couldn’t confirm email delivery. Please retry or email info@solutioneers.in directly.",
      );
      setEmailStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  function handoffToForm() {
    setOpen(false);
    onEnquire(buildDefaultBrief(messages, handoffBrief));
  }

  function reset() {
    setMessages([solWelcomeMessage]);
    setTopics(chatTopics);
    setHandoffBrief(null);
    setEmailOpen(false);
    setEmailStatus("idle");
    setEmailError("");
    setEmailBody("");
    setInput("");
    inputRef.current?.focus();
  }

  const avatarMood = thinking
    ? "thinking"
    : emailStatus === "sent" || handoffBrief
      ? "happy"
      : "idle";

  return (
    <div className={styles.widget}>
      {open && (
        <section
          id="solutioneers-chat"
          className={styles.panel}
          role="dialog"
          aria-labelledby="chat-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              close();
            }
          }}
        >
          <header className={styles.header}>
            <SolAvatar size={48} mood={avatarMood} />
            <div>
              <h2 id="chat-title">Sol</h2>
              <p className={styles.presence}>
                <i aria-hidden="true" />
                {thinking ? "Thinking…" : "Online · Here to help you build"}
              </p>
            </div>
            <button type="button" onClick={close} aria-label="Close chat">
              <LuX />
            </button>
          </header>

          <div
            className={styles.messages}
            role="log"
            aria-label="Chat messages"
            aria-live="polite"
            aria-relevant="additions"
            ref={logRef}
          >
            {messages.map((message, index) => (
              <div
                className={
                  message.role === "user" ? styles.user : styles.assistant
                }
                key={index}
              >
                <span>{message.role === "user" ? "You" : "Sol"}</span>
                <p>{message.text}</p>
                {message.role === "assistant" &&
                  message.sources &&
                  message.sources.length > 0 && (
                    <div className={styles.sources} aria-label="Related links">
                      {message.sources.map((source) => (
                        <Link
                          key={source.url}
                          prefetch={false}
                          href={source.url}
                          className={styles.sourceLink}
                        >
                          {source.title}
                          <LuArrowUpRight aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {thinking && (
              <div className={styles.assistant} aria-label="Sol is typing">
                <span>Sol is typing…</span>
                <div className={styles.typing}>
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            {handoffBrief && !thinking && !emailOpen && (
              <div className={styles.briefCard}>
                <strong>I put together a quick brief for us</strong>
                <p>Review the details before sending them to the team.</p>
                <div className={styles.briefButtons}>
                  <button
                    type="button"
                    onClick={() => openEmailComposer(messages, handoffBrief)}
                  >
                    <LuMail aria-hidden="true" /> Review email
                  </button>
                  <button
                    type="button"
                    className={styles.briefSecondary}
                    onClick={handoffToForm}
                  >
                    Review in form <LuArrowUpRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {emailOpen && (
              <form
                className={styles.emailCard}
                onSubmit={sendEmailFromChat}
                aria-label="Send email from chat"
              >
                <div className={styles.emailCardHeader}>
                  <strong>
                    <LuMail aria-hidden="true" /> Let’s send your note
                  </strong>
                  <button
                    type="button"
                    className={styles.emailClose}
                    onClick={() => setEmailOpen(false)}
                    aria-label="Close email form"
                  >
                    <LuX />
                  </button>
                </div>

                <div className={styles.emailRow}>
                  <input
                    name="name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your name *"
                    required
                    maxLength={100}
                    autoComplete="name"
                  />
                  <input
                    name="email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="Your email *"
                    required
                    maxLength={254}
                    autoComplete="email"
                  />
                </div>

                <input
                  name="company"
                  value={senderCompany}
                  onChange={(e) => setSenderCompany(e.target.value)}
                  placeholder="Company / organisation (optional)"
                  maxLength={200}
                  autoComplete="organization"
                />

                <div className={styles.emailRow}>
                  <select
                    aria-label="Service"
                    value={selectedService}
                    onChange={(e) =>
                      setSelectedService(e.target.value as ContactServiceValue)
                    }
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Budget"
                    value={selectedBudget}
                    onChange={(e) =>
                      setSelectedBudget(e.target.value as ContactBudgetValue)
                    }
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  name="message"
                  rows={3}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="Brief summary of your project *"
                  required
                  maxLength={5000}
                />

                {emailStatus === "error" && (
                  <p className={styles.emailError}>{emailError}</p>
                )}

                {emailStatus === "draft" && (
                  <p className={styles.emailDraft}>
                    Direct email isn’t configured on this server yet.{" "}
                    <a href={draftMailto}>Open prefilled email app ↗</a>
                  </p>
                )}

                <button
                  type="submit"
                  className={styles.emailSubmit}
                  disabled={emailStatus === "sending"}
                >
                  {emailStatus === "sending" ? (
                    "Sending your note…"
                  ) : (
                    <>
                      <LuCheck aria-hidden="true" /> Send my note
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {!emailOpen && (
            <div className={styles.topics} aria-label="Suggested questions">
              {topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={thinking}
                  onClick={() => void ask(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={() =>
                emailOpen
                  ? setEmailOpen(false)
                  : openEmailComposer(messages, handoffBrief)
              }
            >
              {emailOpen ? "Back to chat" : "Email our team"}
            </button>
            <button type="button" disabled={thinking} onClick={reset}>
              Reset chat
            </button>
          </div>

          <form onSubmit={submit} className={styles.composer}>
            <label className={styles.srOnly} htmlFor="chat-question">
              Your question
            </label>
            <input
              id="chat-question"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="What’s on your mind today?"
              maxLength={500}
              autoComplete="off"
              disabled={thinking}
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!input.trim() || thinking}
            >
              <LuSend />
            </button>
          </form>

          <p className={styles.note}>
            Messages go to our server and may use AI.{" "}
            <Link href="/privacy" prefetch={false}>
              Privacy
            </Link>
          </p>
        </section>
      )}

      <SolLauncher
        chatOpen={open}
        thinking={thinking}
        draft={input}
        onDraftChange={setInput}
        onToggleChat={() => (open ? close() : setOpen(true))}
        onSubmitInline={handleInlinePromptSubmit}
        launcherRef={launcherRef}
      />
    </div>
  );
}
