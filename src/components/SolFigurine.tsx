"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import styles from "./SolFigurine.module.scss";

export function SolHeroFigurine({ onActivate }: { onActivate: () => void }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMouseMove(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Math.max(-10, Math.min(10, -relY * 16)),
      y: Math.max(-10, Math.min(10, relX * 16)),
    });
  }

  return (
    <button
      type="button"
      className={styles.heroFigurine}
      onClick={onActivate}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      aria-label="Chat with Sol, Solutioneers AI Growth Architect"
    >
      <span className={styles.promptPill} aria-hidden="true">
        Got an idea? Let&apos;s scope it<span>→</span>
      </span>

      <span className={styles.stage}>
        <span className={styles.aura} aria-hidden="true" />
        <span
          className={styles.tiltLayer}
          style={{
            transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <span className={styles.imageFrame}>
            <Image
              src="/sol-figurine.webp"
              alt="Sol — Solutioneers AI Growth Architect"
              fill
              priority
              sizes="224px"
              className={styles.figurineImg}
            />
          </span>
        </span>
      </span>

      <span className={styles.tagline}>
        ideas into <em>impact</em>
      </span>
    </button>
  );
}

export function SolAvatar({
  size = 34,
  mood = "idle",
}: {
  size?: number;
  mood?: "idle" | "thinking" | "happy";
}) {
  return (
    <span
      className={`${styles.avatar} ${mood === "thinking" ? styles.thinking : ""}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Hovering Solutioneers spark halo */}
        <g className={styles.avatarSpark} stroke="#cefa70" strokeWidth="2.4" strokeLinecap="round">
          <line x1="24" y1="3" x2="24" y2="11" />
          <line x1="20.5" y1="5" x2="27.5" y2="9" />
          <line x1="27.5" y1="5" x2="20.5" y2="9" />
        </g>

        {/* Capsule body */}
        <rect
          x="10"
          y="14"
          width="28"
          height="28"
          rx="14"
          fill="#171f1b"
          stroke="#46583d"
          strokeWidth="1.5"
        />

        {/* Glossy visor */}
        <rect
          x="14"
          y="19"
          width="20"
          height="13"
          rx="6.5"
          fill="#0b100e"
          stroke="#2f3f2d"
          strokeWidth="1"
        />

        {/* Expressive lime eyes */}
        <g className={styles.avatarEyes}>
          <rect x="18.2" y="22.4" width="3.6" height="5.2" rx="1.8" fill="#cefa70" />
          <rect x="26.2" y="22.4" width="3.6" height="5.2" rx="1.8" fill="#cefa70" />
        </g>

        {/* Friendly smile */}
        <path
          d={mood === "happy" ? "M21 29.3 Q24 32.3 27 29.3" : "M21.8 29.6 Q24 31.3 26.2 29.6"}
          stroke="#cefa70"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />

        {/* Subtle lime under-glow */}
        <ellipse cx="24" cy="42" rx="6" ry="1.8" fill="#cefa70" opacity="0.65" />
      </svg>
    </span>
  );
}
