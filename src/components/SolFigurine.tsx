"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Image from "next/image";
import {
  LuBuilding2,
  LuChartNoAxesCombined,
  LuCheck,
  LuCodeXml,
  LuPalette,
} from "react-icons/lu";
import styles from "./SolFigurine.module.scss";

type CheckpointKey = "strategy" | "design" | "technology" | "growth";

interface HeroCheckpoint {
  key: CheckpointKey;
  step: string;
  label: string;
  sublabel: string;
  explanation: string;
  hasCheck?: boolean;
  beamTo: { x: number; y: number };
}

const CHECKPOINTS: HeroCheckpoint[] = [
  {
    key: "strategy",
    step: "Step 01",
    label: "Start strong",
    sublabel: "Business foundations",
    explanation:
      "Starting fresh? I’ll help you register your LLP, Pvt. Ltd., or NGO smoothly.",
    hasCheck: true,
    beamTo: { x: 110, y: 74 },
  },
  {
    key: "design",
    step: "Step 02",
    label: "Stand out",
    sublabel: "Brand & design",
    explanation:
      "Let’s shape a brand & website people trust the second they land.",
    beamTo: { x: 430, y: 174 },
  },
  {
    key: "technology",
    step: "Step 03",
    label: "Work smarter",
    sublabel: "AI & automation",
    explanation:
      "Tired of manual work? Let’s plug in AI, WhatsApp flows & custom tools.",
    hasCheck: true,
    beamTo: { x: 100, y: 344 },
  },
  {
    key: "growth",
    step: "Step 04",
    label: "Grow revenue",
    sublabel: "Growth, connected.",
    explanation:
      "Let’s connect your SEO, campaigns & CRM so leads turn into real growth.",
    beamTo: { x: 420, y: 410 },
  },
];

const ACTIVE_MS = 3800;
const SLEEP_MS = 3000;

export function HeroSolStage({ onActivate }: { onActivate: () => void }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [paused, setPaused] = useState(false);
  // phase: "sleep" (3s calm rest) -> "active" (3.8s checkpoint animation)
  const [phase, setPhase] = useState<"sleep" | "active">("sleep");
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const delay = phase === "sleep" ? SLEEP_MS : ACTIVE_MS;
    const timer = window.setTimeout(() => {
      if (phase === "sleep") {
        setPhase("active");
      } else {
        setPhase("sleep");
        setStepIndex((prev) => (prev + 1) % CHECKPOINTS.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phase, stepIndex, paused]);

  const activeCheckpoint = phase === "active" ? CHECKPOINTS[stepIndex] : null;

  function handleMouseMove(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Math.max(-10, Math.min(10, -relY * 16)),
      y: Math.max(-10, Math.min(10, relX * 16)),
    });
  }

  function jumpToCheckpoint(index: number) {
    setStepIndex(index);
    setPhase("active");
  }

  const icons: Record<CheckpointKey, typeof LuBuilding2> = {
    strategy: LuBuilding2,
    design: LuPalette,
    technology: LuCodeXml,
    growth: LuChartNoAxesCombined,
  };

  return (
    <div
      className="hero-art"
      role="region"
      aria-label="Connected business ecosystem: foundations, brand, technology and growth"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="art-grid" />
      <div className="orbit one" />
      <div className="orbit two" />
      <div className="orbit three" />

      {/* Animated energy connector ray from Sol to the active pointer */}
      {activeCheckpoint && (
        <svg
          className={styles.beamLayer}
          viewBox="0 0 520 480"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className={styles.beamPath}
            d={`M 260 232 Q ${(260 + activeCheckpoint.beamTo.x) / 2} ${
              (232 + activeCheckpoint.beamTo.y) / 2 - 22
            } ${activeCheckpoint.beamTo.x} ${activeCheckpoint.beamTo.y}`}
          />
          <circle
            className={styles.beamPulse}
            cx={activeCheckpoint.beamTo.x}
            cy={activeCheckpoint.beamTo.y}
            r="4.5"
          />
        </svg>
      )}

      {/* Interactive Sol centerpiece */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <button
          type="button"
          className={styles.heroFigurine}
          onClick={onActivate}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          aria-label="Chat with Sol, Solutioneers AI Growth Architect"
        >
          <span className={styles.stage}>
            <span
              className={`${styles.poseLayer} ${
                activeCheckpoint ? styles[`pose_${activeCheckpoint.key}`] : ""
              }`}
            >
              <span className={styles.aura} aria-hidden="true" />

              {/* Checkpoint-specific animation effect */}
              {activeCheckpoint && (
                <span className={styles.fxLayer} aria-hidden="true">
                  {activeCheckpoint.key === "strategy" && (
                    <span className={styles.fxFoundation}>
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                  {activeCheckpoint.key === "design" && (
                    <span className={styles.fxDesign}>
                      <span />
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                  {activeCheckpoint.key === "technology" && (
                    <span className={styles.fxTech}>
                      <span />
                      <i />
                    </span>
                  )}
                  {activeCheckpoint.key === "growth" && (
                    <span className={styles.fxGrowth}>
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                </span>
              )}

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
                    sizes="216px"
                    className={styles.figurineImg}
                  />
                </span>
              </span>
            </span>
          </span>

          <span className={styles.tagline}>
            ideas into <em>impact</em>
          </span>
        </button>

        {/* Checkpoint selector dots */}
        <div
          className={styles.checkpointDots}
          role="tablist"
          aria-label="Sol ecosystem checkpoints"
        >
          {CHECKPOINTS.map((cp, index) => {
            const isCurrent = activeCheckpoint?.key === cp.key;
            return (
              <button
                key={cp.key}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`${cp.step}: ${cp.label}`}
                className={`${styles.dot} ${isCurrent ? styles.dotActive : ""}`}
                onClick={() => jumpToCheckpoint(index)}
              />
            );
          })}
        </div>
      </div>

      {/* The 4 ecosystem pointer cards synchronized with Sol */}
      {CHECKPOINTS.map((cp, index) => {
        const Icon = icons[cp.key];
        const isCurrent = activeCheckpoint?.key === cp.key;
        return (
          <button
            key={cp.key}
            type="button"
            className={`floating-label ${cp.key} ${styles.pointerCard} ${
              isCurrent ? styles.pointerActive : ""
            }`}
            onClick={() => jumpToCheckpoint(index)}
            aria-pressed={isCurrent}
          >
            {isCurrent && <span className={styles.stepBadge}>{cp.step}</span>}
            <Icon aria-hidden="true" />
            <span>
              {cp.label}
              <small>{cp.sublabel}</small>
            </span>
            {cp.hasCheck && <LuCheck aria-hidden="true" />}
          </button>
        );
      })}

      {/* Bottom explanation dock — never overlaps Sol's face or any pointer card */}
      <button
        key={activeCheckpoint ? activeCheckpoint.key : "idle"}
        type="button"
        className={styles.calloutDock}
        onClick={onActivate}
        aria-live="polite"
      >
        {activeCheckpoint ? (
          <>
            <strong>
              {activeCheckpoint.step} · {activeCheckpoint.label}:
            </strong>
            {activeCheckpoint.explanation}
          </>
        ) : (
          <>
            <strong>Hey, I’m Sol 👋</strong>Got an idea? Click me and let’s
            talk it through
            <span>→</span>
          </>
        )}
      </button>
    </div>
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
        <g
          className={styles.avatarSpark}
          stroke="#cefa70"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <line x1="24" y1="3" x2="24" y2="11" />
          <line x1="20.5" y1="5" x2="27.5" y2="9" />
          <line x1="27.5" y1="5" x2="20.5" y2="9" />
        </g>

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

        <g className={styles.avatarEyes}>
          <rect
            x="18.2"
            y="22.4"
            width="3.6"
            height="5.2"
            rx="1.8"
            fill="#cefa70"
          />
          <rect
            x="26.2"
            y="22.4"
            width="3.6"
            height="5.2"
            rx="1.8"
            fill="#cefa70"
          />
        </g>

        <path
          d={
            mood === "happy"
              ? "M21 29.3 Q24 32.3 27 29.3"
              : "M21.8 29.6 Q24 31.3 26.2 29.6"
          }
          stroke="#cefa70"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />

        <ellipse cx="24" cy="42" rx="6" ry="1.8" fill="#cefa70" opacity="0.65" />
      </svg>
    </span>
  );
}
