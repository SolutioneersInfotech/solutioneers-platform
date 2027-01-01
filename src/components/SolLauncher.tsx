"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import Image from "next/image";
import { LuSend, LuStickyNote } from "react-icons/lu";
import styles from "./SolLauncher.module.scss";

const DEFAULT_PROMPT_INTERVAL_MS = 120_000;
const AUTO_HIDE_POPOVER_MS = 12_000;
const NUDGE_ANIM_MS = 1_200;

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
  const [popoverVisible, setPopoverVisible] = useState(false);
  const [inlineExpanded, setInlineExpanded] = useState(false);
  const [nudging, setNudging] = useState(false);
  const [hoveredOrFocused, setHoveredOrFocused] = useState(false);
  const [prevChatOpen, setPrevChatOpen] = useState(chatOpen);

  const inlineInputRef = useRef<HTMLInputElement>(null);
  const intervalMs = parsePromptIntervalMs();

  // Hide popover cleanly whenever full chat opens (React-recommended prop-sync pattern)
  if (chatOpen !== prevChatOpen) {
    setPrevChatOpen(chatOpen);
    if (chatOpen) {
      setPopoverVisible(false);
      setInlineExpanded(false);
      setNudging(false);
    }
  }

  // Focus inline prompt when expanded via the tiny note icon
  useEffect(() => {
    if (inlineExpanded) {
      inlineInputRef.current?.focus();
    }
  }, [inlineExpanded]);

  // Periodic nudge timer (pauses when chat is open, tab is hidden, or interval <= 0)
  useEffect(() => {
    if (chatOpen || inlineExpanded || intervalMs <= 0) return;

    let timerId: number | null = null;
    let animId: number | null = null;

    const clearTimers = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (animId !== null) {
        window.clearTimeout(animId);
        animId = null;
      }
    };

    const scheduleNext = () => {
      if (document.hidden) return;
      timerId = window.setTimeout(() => {
        if (document.hidden) return;
        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        if (reducedMotion) {
          setPopoverVisible(true);
        } else {
          setNudging(true);
          animId = window.setTimeout(() => {
            setNudging(false);
            setPopoverVisible(true);
          }, NUDGE_ANIM_MS);
        }
        scheduleNext();
      }, intervalMs);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        clearTimers();
        setNudging(false);
      } else {
        scheduleNext();
      }
    };

    scheduleNext();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearTimers();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [chatOpen, inlineExpanded, intervalMs]);

  // Auto-hide collapsed popover if untouched; stay open if expanded, hovered, focused, or has draft
  useEffect(() => {
    if (
      !popoverVisible ||
      inlineExpanded ||
      hoveredOrFocused ||
      draft.trim().length > 0
    ) {
      return;
    }
    const hideId = window.setTimeout(() => {
      setPopoverVisible(false);
    }, AUTO_HIDE_POPOVER_MS);
    return () => window.clearTimeout(hideId);
  }, [popoverVisible, inlineExpanded, hoveredOrFocused, draft]);

  function handlePopoverKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    setInlineExpanded(false);
    setPopoverVisible(false);
    launcherRef.current?.focus();
  }

  function handleInlineSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim().slice(0, 500);
    if (!trimmed || thinking) return;
    setInlineExpanded(false);
    setPopoverVisible(false);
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
          {!inlineExpanded ? (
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
        className={`${styles.figurineBtn} ${nudging ? styles.nudgeAnim : ""}`}
        onClick={onToggleChat}
        aria-label={chatOpen ? "Close chat with Sol" : "Chat with Sol"}
        aria-expanded={chatOpen}
        aria-controls={chatOpen ? "solutioneers-chat" : undefined}
        aria-haspopup="dialog"
      >
        <span className={styles.figurineFrame} aria-hidden="true">
          <Image
            src="/sol-figurine.webp"
            alt=""
            fill
            sizes="64px"
            className={styles.figurineImg}
          />
        </span>
      </button>
    </div>
  );
}
