"use client";

import { useId } from "react";
import styles from "./SolHeaderAvatar.module.scss";

export type SolAvatarMood = "idle" | "thinking" | "happy";

export interface SolAvatarProps {
  size?: number;
  mood?: SolAvatarMood;
  className?: string;
}

const HEAD_PATH =
  "M280 149C216 149 180 190 178 241Q175 264 182 282C198 336 362 336 378 282Q385 264 382 241C380 190 344 149 280 149Z";

const EYE_CENTERS = [241, 319] as const;
const EYE_Y = 247;
const EYE_CLIP_WIDTH = 27;
const EYE_CLIP_HEIGHT = 39;
const EYE_CLIP_RADIUS = 13.5;

export function SolAvatar({
  size = 48,
  mood = "idle",
  className,
}: SolAvatarProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const imageId = `sol-img-${uid}`;
  const headClipId = `sol-head-clip-${uid}`;
  const eyesClipId = `sol-eyes-clip-${uid}`;
  const lidGradId = `sol-lid-grad-${uid}`;
  const headRimId = `sol-head-rim-${uid}`;
  const spokeAuraId = `sol-spoke-aura-${uid}`;

  const moodClass =
    mood === "thinking"
      ? styles.moodThinking
      : mood === "happy"
        ? styles.moodHappy
        : styles.moodIdle;

  const rootClassName = className
    ? `${styles.root} ${moodClass} ${className}`
    : `${styles.root} ${moodClass}`;

  return (
    <span
      className={rootClassName}
      style={{ width: size, height: size }}
      data-mood={mood}
      aria-hidden="true"
    >
      <svg
        className={styles.svg}
        viewBox="140 60 280 280"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <image
            id={imageId}
            href="/sol-figurine.webp"
            x={0}
            y={0}
            width={560}
            height={560}
            preserveAspectRatio="none"
          />

          <clipPath id={headClipId}>
            <path d={HEAD_PATH} />
          </clipPath>

          <clipPath id={eyesClipId}>
            {EYE_CENTERS.map((cx) => (
              <rect
                key={cx}
                x={cx - EYE_CLIP_WIDTH / 2}
                y={EYE_Y - EYE_CLIP_HEIGHT / 2}
                width={EYE_CLIP_WIDTH}
                height={EYE_CLIP_HEIGHT}
                rx={EYE_CLIP_RADIUS}
                ry={EYE_CLIP_RADIUS}
              />
            ))}
          </clipPath>

          <linearGradient id={lidGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#151b22" />
            <stop offset="55%" stopColor="#0c1015" />
            <stop offset="100%" stopColor="#080b0f" />
          </linearGradient>

          <linearGradient id={headRimId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
            <stop offset="52%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#b8f527" stopOpacity="0.14" />
          </linearGradient>

          <radialGradient id={spokeAuraId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c4ff3d" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#9ce818" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#9ce818" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform="translate(280 240)">
          <g className={styles.floatRig}>
            <g transform="translate(-280 -240)">
              {/* 6-point lime spoke centered at (280, 104), radius 24 */}
              <g transform="translate(280 104)">
                <g className={styles.starBob}>
                  <circle
                    className={styles.starAura}
                    cx={0}
                    cy={0}
                    r={50}
                    fill={`url(#${spokeAuraId})`}
                  />
                  <g className={styles.starSpin}>
                    <path
                      d="M0 -24V24M-21 -12L21 12M-21 12L21 -12"
                      stroke="#ddffa2"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              </g>
              {/* Head portrait clipped strictly to supplied head silhouette */}
              <g transform="translate(280 244)">
                <g className={styles.headMoodRig}>
                  <g transform="translate(-280 -244)">
                    <g clipPath={`url(#${headClipId})`}>
                      <use href={`#${imageId}`} />

                      <path
                        d={HEAD_PATH}
                        stroke={`url(#${headRimId})`}
                        strokeWidth={3}
                        opacity="0.55"
                      />

                      {/* Dark visor eyelids clipped tightly over original 23x35 lime eyes */}
                      <g clipPath={`url(#${eyesClipId})`}>
                        {EYE_CENTERS.map((cx) => (
                          <g key={`blink-${cx}`}>
                            <g transform={`translate(${cx} 227)`}>
                              <rect
                                className={styles.eyelidUpper}
                                x={-15}
                                y={0}
                                width={30}
                                height={19}
                                fill={`url(#${lidGradId})`}
                              />
                            </g>
                            <g transform={`translate(${cx} 267)`}>
                              <rect
                                className={styles.eyelidLower}
                                x={-15}
                                y={-19}
                                width={30}
                                height={19}
                                fill={`url(#${lidGradId})`}
                              />
                            </g>
                          </g>
                        ))}
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </span>
  );
}
