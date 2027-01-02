"use client";

import { Fragment, useId, type CSSProperties } from "react";
import styles from "./CapabilityStrip.module.scss";

const stages = ["START.", "DESIGN.", "BUILD.", "GROW.", "TRANSFORM."];

function SteeringMark({ active }: { active: boolean }) {
  const id = useId();
  return (
    <span className={styles.mark} data-active={active} aria-hidden="true">
      <svg viewBox="0 0 100 112">
        {active && (
          <g className={styles.driver}>
            <clipPath id={id}>
              <path d="M280 149C216 149 180 190 178 241Q175 264 182 282C198 336 362 336 378 282Q385 264 382 241C380 190 344 149 280 149Z" />
            </clipPath>
            <g transform="translate(-28.4 -23) scale(.28)">
              <image
                href="/sol-figurine.webp"
                width="560"
                height="560"
                clipPath={`url(#${id})`}
              />
              <path
                d="M280 80V128M259 92L301 116M259 116L301 92"
                stroke="#ddffa2"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M30 61Q15 65 22 84H78Q85 65 70 61"
              fill="#25332c"
              stroke="#697568"
              strokeWidth="2"
            />
            <circle
              className={styles.rim}
              cx="50"
              cy="83"
              r="23"
              fill="#101713"
              stroke="#98b281"
              strokeWidth="3"
            />
            <circle
              cx="50"
              cy="83"
              r="20"
              fill="none"
              stroke="#45553c"
              strokeWidth="2"
            />
          </g>
        )}
        <g
          className={styles.turn}
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <path d="M50 65v36M34.4 74l31.2 18M34.4 92l31.2-18" />
        </g>
        {active && (
          <g
            className={styles.grips}
            fill="#35443d"
            stroke="#bbd2a9"
            strokeWidth="2"
          >
            {[27, 73].map((x) => (
              <g key={x}>
                <rect x={x - 7} y="73" width="14" height="20" rx="6" />
                <path
                  d={`M${x - 4} 79h8m-8 4h8`}
                  stroke="#9daea3"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>
        )}
      </svg>
    </span>
  );
}

export default function CapabilityStrip({
  beat,
  paused,
  duration,
}: {
  beat: number;
  paused: boolean;
  duration: number;
}) {
  const current = Math.ceil(beat / 2);
  const active = beat % 2 === 1;
  const timing = {
    "--active": `${duration}ms`,
    "--play": paused ? "paused" : "running",
  } as CSSProperties;
  return (
    <div className={styles.strip} style={timing}>
      <div className={`shell ${styles.row}`}>
        {stages.map((word, i) => (
          <Fragment key={word}>
            {i > 0 && <SteeringMark active={active && current === i} />}
            <span
              className={styles.word}
              data-state={
                i > current
                  ? "waiting"
                  : active && i === current
                    ? "revealing"
                    : "visible"
              }
            >
              {word}
            </span>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
