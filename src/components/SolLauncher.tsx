"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import SolLauncherFigure from "./SolLauncherFigure";
import styles from "./SolLauncher.module.scss";

const GREETING = "Hey, I’m Sol";
const DISPLAY_MS = 8_000;
const DEFAULT_PROMPT_INTERVAL_MS = 30_000;

function isUserTyping(): boolean {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return false;
  const tag = active.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    active.isContentEditable
  );
}

function parsePromptIntervalMs(): number {
  const raw = process.env.NEXT_PUBLIC_SOL_PROMPT_INTERVAL_MS;
  if (raw === undefined || raw === "") return DEFAULT_PROMPT_INTERVAL_MS;
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 2147483647)
    return DEFAULT_PROMPT_INTERVAL_MS;
  return parsed === 0 ? 0 : Math.max(parsed, 1500);
}

interface SolLauncherProps {
  chatOpen: boolean;
  onToggleChat: () => void;
  launcherRef: RefObject<HTMLButtonElement | null>;
}

export default function SolLauncher({
  chatOpen,
  onToggleChat,
  launcherRef,
}: SolLauncherProps) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [prevChatOpen, setPrevChatOpen] = useState(chatOpen);
  const intervalMs = parsePromptIntervalMs();
  const clock = useRef({ elapsed: 0, next: GREETING });

  // Hide popover cleanly whenever full chat opens (React-recommended prop-sync pattern)
  if (chatOpen !== prevChatOpen) {
    setPrevChatOpen(chatOpen);
    if (chatOpen) setPrompt(null);
  }

  // Use one visible-time clock for the introduction and recurring prompts.
  useEffect(() => {
    if (chatOpen || !intervalMs) return;
    const schedule = clock.current;
    let timer: number | undefined;
    let started: number | undefined;

    function pause() {
      window.clearTimeout(timer);
      if (started !== undefined)
        schedule.elapsed += performance.now() - started;
      started = undefined;
    }

    function resume() {
      if (started !== undefined || document.hidden || isUserTyping()) return;
      started = performance.now();
      timer = window.setTimeout(
        () => {
          pause();
          if (document.hidden || isUserTyping()) return;
          schedule.elapsed = 0;
          setPrompt(schedule.next);
          schedule.next = schedule.next === GREETING ? "Ask Sol" : GREETING;
          resume();
        },
        Math.max(0, intervalMs - schedule.elapsed),
      );
    }

    function sync() {
      if (document.hidden || isUserTyping()) pause();
      else resume();
    }
    resume();
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("focusin", sync);
    document.addEventListener("focusout", sync);
    return () => {
      pause();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("focusin", sync);
      document.removeEventListener("focusout", sync);
    };
  }, [chatOpen, intervalMs]);

  useEffect(() => {
    if (!prompt) return;
    const id = window.setTimeout(() => setPrompt(null), DISPLAY_MS);
    return () => window.clearTimeout(id);
  }, [prompt]);

  function handlePopoverKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    setPrompt(null);
    launcherRef.current?.focus();
  }

  return (
    <div className={styles.launcherWrap} onKeyDown={handlePopoverKeyDown}>
      {!chatOpen && prompt && (
        <div className={styles.popover} key={prompt}>
          <button
            type="button"
            className={styles.greeting}
            onClick={onToggleChat}
            aria-label={prompt}
          >
            <span aria-hidden="true">
              {Array.from(prompt, (letter, index) => (
                <span key={index} style={{ animationDelay: `${index * 78}ms` }}>
                  {letter}
                </span>
              ))}
            </span>
          </button>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        className={styles.figurineBtn}
        onClick={onToggleChat}
        aria-label={chatOpen ? "Close chat with Sol" : "Chat with Sol"}
        aria-expanded={chatOpen}
        aria-controls={chatOpen ? "solutioneers-chat" : undefined}
        aria-haspopup="dialog"
      >
        <span className={styles.figurineFrame} aria-hidden="true">
          <SolLauncherFigure />
        </span>
      </button>
    </div>
  );
}
