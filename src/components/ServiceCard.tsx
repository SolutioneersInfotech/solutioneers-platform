"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LuChevronDown, LuPlus } from "react-icons/lu";

const labels = ["Problem", "Why it matters", "How we help"];

const pauseTicks = 10;

function TypedStory({ lines }: { lines: string[] }) {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    const end = lines.join("").length + (lines.length - 1) * pauseTicks;
    let elapsed = 0;
    const timer = window.setInterval(() => {
      setTicks(++elapsed);
      if (elapsed >= end) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [lines]);

  return lines.map((line, index) => {
    const offset = lines.slice(0, index).join("").length + index * pauseTicks;
    const count = Math.max(0, ticks - offset);
    return (
      <p
        key={labels[index]}
        style={{ visibility: count ? "visible" : "hidden" }}
      >
        <strong>{labels[index]}</strong> {line.slice(0, count)}
        <span style={{ visibility: "hidden" }}>{line.slice(count)}</span>
      </p>
    );
  });
}

export default function ServiceCard({
  icon,
  label,
  title,
  text,
  tags,
  story,
  href,
}: {
  icon: ReactNode;
  label: string;
  title: string;
  text: string;
  tags: string[];
  story: string[];
  href: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const show = hovered || expanded;
  return (
    <article
      className="service-card"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setAnimate(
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
        aria-expanded={show}
        onClick={() => {
          setHovered(false);
          setExpanded(!show);
        }}
      >
        {icon}
        <span>{label}</span>
        <LuChevronDown aria-hidden="true" />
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
        <div className="service-story" aria-hidden={!show}>
          {story.map((line, i) => (
            <p key={labels[i]}>
              <strong>{labels[i]}</strong> {line}
            </p>
          ))}
        </div>
        {animate && hovered && !expanded && (
          <div className="service-story service-typing" aria-hidden="true">
            <TypedStory lines={story} />
          </div>
        )}
      </div>
      <a className="service-cta" href={href} aria-label={`Explore ${label}`}>
        Let’s explore <LuPlus />
      </a>
    </article>
  );
}
