"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import SolLauncherFigure from "./SolLauncherFigure";
import { LuSend, LuStickyNote } from "react-icons/lu";
import styles from "./SolLauncher.module.scss";

const GREETING = "Hey, I’m Sol";
const INTRO_DURATION_MS = 4_000;
const INTRO_DELAY_MS = 60_000;
const DEFAULT_PROMPT_INTERVAL_MS = 120_000;
const AUTO_HIDE_POPOVER_MS = 12_000;

type PopoverMode = "intro" | "ask" | null;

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
  thinking: boolean;
  draft: string;
  onDraftChange: (value: string) => void;
  onToggleChat: () => void;
  onSubmitInline: (text: string) => void;
  launcherRef: RefObject<HTMLButtonElement | null>;
}

export default function SolLauncher({
  chatOpen,
  thinking,
  draft,
  onDraftChange,
  onToggleChat,
  onSubmitInline,
  launcherRef,
}: SolLauncherProps) {
  const [popoverMode, setPopoverMode] = useState<PopoverMode>(null);
  const [inlineExpanded, setInlineExpanded] = useState(false);
  const [hoveredOrFocused, setHoveredOrFocused] = useState(false);
  const [prevChatOpen, setPrevChatOpen] = useState(chatOpen);

  const inlineInputRef = useRef<HTMLInputElement>(null);
  const intervalMs = parsePromptIntervalMs();
  const clock = useRef({
    elapsed: 0,
    intro: INTRO_DELAY_MS,
    ask: intervalMs || Infinity,
  });
  const popoverVisible = popoverMode !== null;

  // Hide popover cleanly whenever full chat opens (React-recommended prop-sync pattern)
  if (chatOpen !== prevChatOpen) {
    setPrevChatOpen(chatOpen);
    if (chatOpen) {
      setPopoverMode(null);
      setInlineExpanded(false);
    }
  }

  // Focus inline prompt when expanded via the tiny note icon
  useEffect(() => {
    if (inlineExpanded) {
      inlineInputRef.current?.focus();
    }
  }, [inlineExpanded]);

  // Use one visible-time clock for the introduction and recurring prompts.
  useEffect(() => {
    if (chatOpen || inlineExpanded) return;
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
      const next = Math.min(schedule.intro, schedule.ask);
      if (!Number.isFinite(next)) return;
      started = performance.now();
      timer = window.setTimeout(
        () => {
          pause();
          if (document.hidden || isUserTyping()) return;
          schedule.elapsed = Math.max(schedule.elapsed, next);
          if (next === schedule.intro) {
            schedule.intro = Infinity;
            setPopoverMode("intro");
          } else {
            setPopoverMode((current) =>
              current === "intro" ? current : "ask",
            );
          }
          if (schedule.ask <= schedule.elapsed)
            schedule.ask = schedule.elapsed + intervalMs;
          resume();
        },
        Math.max(0, next - schedule.elapsed),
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
  }, [chatOpen, inlineExpanded, intervalMs]);

  // The greeting has a fixed lifetime, independent of pointer and draft state.
  useEffect(() => {
    if (popoverMode !== "intro") return;
    const id = window.setTimeout(() => setPopoverMode(null), INTRO_DURATION_MS);
    return () => window.clearTimeout(id);
  }, [popoverMode]);

  // Keep the editable Ask Sol prompt available while in use.
  useEffect(() => {
    if (
      popoverMode !== "ask" ||
      inlineExpanded ||
      hoveredOrFocused ||
      draft.trim().length > 0
    ) {
      return;
    }
    const hideId = window.setTimeout(() => {
      setPopoverMode(null);
    }, AUTO_HIDE_POPOVER_MS);
    return () => window.clearTimeout(hideId);
  }, [popoverMode, inlineExpanded, hoveredOrFocused, draft]);

  function handlePopoverKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    setInlineExpanded(false);
    setPopoverMode(null);
    launcherRef.current?.focus();
  }

  function handleInlineSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim().slice(0, 500);
    if (!trimmed || thinking) return;
    setInlineExpanded(false);
    setPopoverMode(null);
    onSubmitInline(trimmed);
  }

  return (
    <div
      className={styles.launcherWrap}
      onKeyDown={handlePopoverKeyDown}
      onMouseEnter={() => setHoveredOrFocused(true)}
      onMouseLeave={() => setHoveredOrFocused(false)}
      onFocus={() => setHoveredOrFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHoveredOrFocused(false);
        }
      }}
    >
      {!chatOpen && popoverVisible && (
        <div
          className={`${styles.popover} ${inlineExpanded ? styles.popoverExpanded : ""}`}
          role="region"
          aria-label="Quick prompt for Sol"
        >
          {popoverMode === "intro" ? (
            <button
              type="button"
              className={styles.greeting}
              onClick={onToggleChat}
              aria-label={GREETING}
            >
              <span aria-hidden="true">
                {Array.from(GREETING, (letter, index) => (
                  <span
                    key={index}
                    style={{ animationDelay: `${index * 78}ms` }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
            </button>
          ) : !inlineExpanded ? (
            <>
              <button
                type="button"
                className={styles.popoverPromptBtn}
                onClick={onToggleChat}
              >
                Ask Sol
              </button>
              <button
                type="button"
                className={styles.noteBtn}
                onClick={() => setInlineExpanded(true)}
                aria-label="Type a quick note to Sol"
                aria-expanded={inlineExpanded}
              >
                <LuStickyNote aria-hidden="true" />
              </button>
            </>
          ) : (
            <form onSubmit={handleInlineSubmit} className={styles.inlineForm}>
              <label className={styles.srOnly} htmlFor="sol-inline-prompt">
                Quick message for Sol
              </label>
              <input
                id="sol-inline-prompt"
                ref={inlineInputRef}
                type="text"
                className={styles.inlineInput}
                value={draft}
                onChange={(event) => onDraftChange(event.target.value)}
                placeholder="Ask Sol anything…"
                maxLength={500}
                autoComplete="off"
                disabled={thinking}
              />
              <button
                type="submit"
                className={styles.inlineSend}
                aria-label="Send quick message to Sol"
                disabled={!draft.trim() || thinking}
              >
                <LuSend aria-hidden="true" />
              </button>
            </form>
          )}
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
