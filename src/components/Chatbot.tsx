"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { LuArrowUpRight, LuSend, LuX } from "react-icons/lu";
import {
  chatTopics,
  getSolFallbackReply,
  solWelcomeMessage,
  type SolChatMessage,
  type SolChatResponse,
} from "@/lib/chatbot";
import { SolAvatar } from "@/components/SolFigurine";
import styles from "./Chatbot.module.scss";

interface ChatbotProps {
  onEnquire: (message: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function Chatbot({
  onEnquire,
  open: controlledOpen,
  onOpenChange,
}: ChatbotProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<SolChatMessage[]>([
    solWelcomeMessage,
  ]);
  const [topics, setTopics] = useState<string[]>(chatTopics);
  const [handoffBrief, setHandoffBrief] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const [mode, setMode] = useState<"llm" | "guide">("llm");

  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  function setOpen(next: boolean) {
    if (onOpenChange) onOpenChange(next);
    else setInternalOpen(next);
  }

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open && logRef.current)
      logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, thinking, handoffBrief, open]);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  async function ask(question: string) {
    const trimmed = question.trim().slice(0, 500);
    if (!trimmed || thinking) return;

    const nextHistory: SolChatMessage[] = [
      ...messages.slice(-14),
      { role: "user", text: trimmed },
    ];
    setMessages(nextHistory);
    setInput("");
    setThinking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextHistory }),
      });

      const data = (await response.json()) as Partial<SolChatResponse>;
      if (typeof data.reply === "string" && data.reply.trim()) {
        setMessages((prev) => [
          ...prev.slice(-26),
          { role: "assistant", text: data.reply!.trim() },
        ]);
        if (data.suggestedTopics?.length) setTopics(data.suggestedTopics);
        if (data.handoffBrief) setHandoffBrief(data.handoffBrief);
        if (data.mode) setMode(data.mode);
      } else {
        throw new Error("Unexpected response");
      }
    } catch {
      const fallback = getSolFallbackReply(nextHistory);
      setMessages((prev) => [
        ...prev.slice(-26),
        { role: "assistant", text: fallback.reply },
      ]);
      if (fallback.suggestedTopics?.length) setTopics(fallback.suggestedTopics);
      if (fallback.handoffBrief) setHandoffBrief(fallback.handoffBrief);
      setMode("guide");
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(input);
  }

  function handoff() {
    const questions = messages
      .filter((message) => message.role === "user")
      .slice(-4)
      .map((message) => message.text);
    setOpen(false);
    onEnquire(
      handoffBrief ||
        (questions.length
          ? `Project brief from Sol chat:\n${questions.map((q) => `- ${q}`).join("\n")}`
          : "I'd like to discuss how Solutioneers can help my business grow."),
    );
  }

  function reset() {
    setMessages([solWelcomeMessage]);
    setTopics(chatTopics);
    setHandoffBrief(null);
    setInput("");
    inputRef.current?.focus();
  }

  const avatarMood = thinking ? "thinking" : handoffBrief ? "happy" : "idle";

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
            <SolAvatar size={40} mood={avatarMood} />
            <div>
              <h2 id="chat-title">Sol</h2>
              <p>Solutioneers · AI Growth Architect</p>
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
              </div>
            ))}

            {thinking && (
              <div className={styles.assistant} aria-label="Sol is thinking">
                <span>Sol</span>
                <div className={styles.typing}>
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            {handoffBrief && !thinking && (
              <div className={styles.briefCard}>
                <strong>Project brief ready</strong>
                <p>
                  Sol summarized your goals so our team can jump straight into
                  scoping.
                </p>
                <button type="button" onClick={handoff}>
                  Send brief to team <LuArrowUpRight aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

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

          <div className={styles.actions}>
            <button type="button" onClick={handoff}>
              Discuss with our team
            </button>
            <button type="button" onClick={reset}>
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
              placeholder="Tell Sol what you’re building…"
              maxLength={500}
              autoComplete="off"
              disabled={thinking}
            />
            <button
              type="submit"
              aria-label="Send chat message"
              disabled={!input.trim() || thinking}
            >
              <LuSend />
            </button>
          </form>

          <p className={styles.note}>
            {mode === "llm"
              ? "AI-assisted discovery by Sol. Chat stays in this tab."
              : "Guided discovery by Sol. Chat stays in this tab."}
          </p>
        </section>
      )}

      <button
        className={styles.launcher}
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? "Close Sol chat" : "Chat with Sol"}
        aria-expanded={open}
        aria-controls={open ? "solutioneers-chat" : undefined}
        aria-haspopup="dialog"
      >
        <SolAvatar size={32} mood={open ? avatarMood : "idle"} />
        <span className={styles.launcherLabel}>Ask Sol</span>
      </button>
    </div>
  );
}
