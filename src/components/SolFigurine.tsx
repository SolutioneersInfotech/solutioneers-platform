"use client";

import { useEffect, useState, useRef, type ReactNode, type MouseEvent } from "react";
import CapabilityStrip from "./CapabilityStrip";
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

// Keep the original flight speed while extending the holds in flutter.
const ACTIVE_MS = 6_080;
const SLEEP_MS = 2_000;

export function HeroSolStage({
  onActivate,
  children,
}: {
  onActivate: () => void;
  children: ReactNode;
}) {
  // Beat zero is the opening rest. Each checkpoint has one active beat
  // followed by a rest that keeps its newly revealed word visible.
  const [beat, setBeat] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inactive, setInactive] = useState(false);
  const active = beat % 2 === 1;
  const remaining = useRef({ beat: 0, ms: SLEEP_MS });
  const stopped = paused || inactive;

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setInactive(document.hidden || reduced.matches);
    sync();
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (stopped) return;
    if (remaining.current.beat !== beat) {
      remaining.current = { beat, ms: active ? ACTIVE_MS : SLEEP_MS };
    }
    const started = performance.now();
    const timer = window.setTimeout(() => {
      setBeat(beat === CHECKPOINTS.length * 2 ? 1 : beat + 1);
    }, remaining.current.ms);
    return () => {
      clearTimeout(timer);
      const elapsed = performance.now() - started;
      remaining.current.ms = Math.max(0, remaining.current.ms - elapsed);
    };
  }, [beat, active, stopped]);

  return (
    <>
      <section className="hero shell" id="home">
        {children}
        <HeroArtwork
          onActivate={onActivate}
          activeIndex={active ? Math.floor(beat / 2) : -1}
          stopped={stopped}
          setPaused={setPaused}
          jumpToCheckpoint={(i) => {
            setPaused(false);
            setBeat(i * 2 + 1);
          }}
        />
      </section>
      <CapabilityStrip beat={beat} paused={stopped} duration={ACTIVE_MS} />
    </>
  );
}

function HeroArtwork({
  onActivate,
  activeIndex,
  stopped,
  setPaused,
  jumpToCheckpoint,
}: {
  onActivate: () => void;
  activeIndex: number;
  stopped: boolean;
  setPaused: (paused: boolean) => void;
  jumpToCheckpoint: (index: number) => void;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const activeCheckpoint = CHECKPOINTS[activeIndex] ?? null;

  function handleMouseMove(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Math.max(-10, Math.min(10, -relY * 16)),
      y: Math.max(-10, Math.min(10, relX * 16)),
    });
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
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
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
                  {/* Keep the chest anchor in the bitmap's coordinate system through tilt and resize. */}
                  <svg
                    aria-hidden="true"
                    className={styles.badgeLayer}
                    viewBox="0 0 560 560"
                    focusable="false"
                  >
                    <g transform={activeIndex % 2 === 1 ? "translate(280 361) scale(-1 1)" : "translate(280 361)"}>
                      <g
                        key={activeCheckpoint?.key ?? "rest"}
                        className={styles.badge}
                        style={{
                          animationName: activeCheckpoint ? undefined : "none",
                          animationDuration: `${ACTIVE_MS}ms`,
                          animationPlayState: stopped ? "paused" : "running",
                        }}
                      >
                        <path
                          d="M0 -24V24M-21 -12L21 12M-21 12L21 -12"
                          stroke="#d9ff89"
                          strokeWidth="7"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  </svg>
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
            <strong>Hey, I’m Sol</strong>Got an idea? Click me and let’s talk
            it through
          </>
        )}
      </button>
    </div>
  );
}
