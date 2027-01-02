"use client";

import { useEffect, useState, type ReactNode } from "react";
import ServiceExample, { type ServiceEffect } from "./ServiceExample";
import { LuChevronRight, LuPlus } from "react-icons/lu";

const LETTER_MS = 28;
const READ_MS = 2000;

function TypedStory({ lines, motion }: { lines: string[]; motion: boolean }) {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(1);
  const line = lines[index];

  useEffect(() => {
    if (motion && count < line.length) {
      const timer = window.setTimeout(() => setCount(count + 1), LETTER_MS);
      return () => window.clearTimeout(timer);
    }
    if (index === lines.length - 1) return;
    const timer = window.setTimeout(
      () => {
        setIndex(index + 1);
        setCount(1);
      },
      motion ? READ_MS : READ_MS + line.length * LETTER_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index, count, line, lines.length, motion]);

  return <p>{motion ? line.slice(0, count) : line}</p>;
}

export default function ServiceCard({
  icon,
  effect,
  label,
  title,
  text,
  tags,
  story,
  href,
}: {
  icon: ReactNode;
  effect: ServiceEffect;
  label: string;
  title: string;
  text: string;
  tags: string[];
  story: string[];
  href: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [motion, setMotion] = useState(false);
  // Tap and keyboard users can advance the same answers at their own pace.
  const [page, setPage] = useState(-1);
  const show = hovered || page >= 0;
  return (
    <article
      className="service-card"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && page < 0) {
          setMotion(
            matchMedia("(prefers-reduced-motion: no-preference)").matches,
          );
          setHovered(true);
        }
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <button
        type="button"
        className="service-top"
        data-effect={effect}
        aria-expanded={show}
        aria-label={`${label} — ${page === story.length - 1 ? "Show summary" : "Next detail"}`}
        onClick={() => {
          setHovered(false);
          setPage(page === story.length - 1 ? -1 : page + 1);
        }}
      >
        {icon}
        <span>{label}</span>
        <LuChevronRight aria-hidden="true" />
      </button>
      <h3>{title}</h3>
      <div className="service-body">
        <div className="service-summary" aria-hidden={show}>
          <p>{text}</p>
          <div className="tags">
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
        <div className="service-reserve" aria-hidden="true">
          {story.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {show && (
          <div className="service-story">
            {hovered ? (
              <>
                <span className="service-accessible">{story.join(" ")}</span>
                <div aria-hidden="true">
                  <TypedStory lines={story} motion={motion} />
                </div>
              </>
            ) : (
              <p aria-live="polite">{story[page]}</p>
            )}
            <ServiceExample effect={effect} />
          </div>
        )}
      </div>
      <a className="service-cta" href={href} aria-label={`Explore ${label}`}>
        Let’s explore <LuPlus />
      </a>
    </article>
  );
}
