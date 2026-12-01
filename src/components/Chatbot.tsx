"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { LuMessageCircle, LuSend, LuSparkles, LuX } from "react-icons/lu";
import { chatTopics, getChatReply } from "@/lib/chatbot";
import styles from "./Chatbot.module.scss";

type Message = { role: "assistant" | "user"; text: string };
const welcome: Message = {
  role: "assistant",
  text: "Hi! Let’s find your next growth opportunity. Ask about our services, AI & automation, or how to get your project started.",
};

export default function Chatbot({
  onEnquire,
}: {
  onEnquire: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open && logRef.current)
      logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, open]);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }
  function ask(question: string) {
    const trimmed = question.trim().slice(0, 500);
    if (!trimmed) return;
    setMessages((previous) => [
      ...previous.slice(-28),
      { role: "user", text: trimmed },
      { role: "assistant", text: getChatReply(trimmed) },
    ]);
    setInput("");
    inputRef.current?.focus();
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(input);
  }
  function handoff() {
    const questions = messages
      .filter((message) => message.role === "user")
      .slice(-3)
      .map((message) => message.text);
    setOpen(false);
    onEnquire(
      questions.length
        ? `I'd like to discuss:\n${questions.join("\n")}`
        : "I'd like to discuss how Solutioneers can help my business grow.",
    );
  }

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
            <LuSparkles aria-hidden="true" />
            <div>
              <h2 id="chat-title">Let’s talk growth.</h2>
              <p>Solutioneers · Instant service guide</p>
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
                <span>
                  {message.role === "user" ? "You" : "Solutioneers guide"}
                </span>
                <p>{message.text}</p>
              </div>
            ))}
          </div>
          <div className={styles.topics} aria-label="Suggested questions">
            {chatTopics.map((topic) => (
              <button key={topic} type="button" onClick={() => ask(topic)}>
                {topic}
              </button>
            ))}
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={handoff}>
              Discuss with our team
            </button>
            <button
              type="button"
              onClick={() => {
                setMessages([welcome]);
                setInput("");
                inputRef.current?.focus();
              }}
            >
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
              placeholder="What would you like to explore?"
              maxLength={500}
              autoComplete="off"
            />
            <button
              type="submit"
              aria-label="Send chat message"
              disabled={!input.trim()}
            >
              <LuSend />
            </button>
          </form>
          <p className={styles.note}>
            Automated answers, not live support. Chat stays in this tab.
          </p>
        </section>
      )}
      <button
        className={styles.launcher}
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? "Close chat" : "Chat with Solutioneers"}
        aria-expanded={open}
        aria-controls={open ? "solutioneers-chat" : undefined}
        aria-haspopup="dialog"
      >
        <LuMessageCircle aria-hidden="true" />
        {/* <span>Let’s talk growth</span> */}
      </button>
    </div>
  );
}
