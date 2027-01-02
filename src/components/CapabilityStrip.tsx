"use client";

import { Fragment, useCallback, useId, type CSSProperties } from "react";
import styles from "./CapabilityStrip.module.scss";

const stages = ["START.", "DESIGN.", "BUILD.", "GROW.", "TRANSFORM."];

function SteeringMark({ active }: { active: boolean }) {
  const id = useId();
  // Pick one pose per reveal so pausing or re-rendering never changes it.
  const setPose = useCallback(
    (svg: SVGSVGElement | null) => {
      if (!svg || !active) return;
      const lean = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2);
      svg.style.setProperty("--lean", `${lean}deg`);
      svg.style.setProperty("--tilt", `${-8 - Math.random() * 12}deg`);
      svg.style.setProperty("--depth", String(0.64 + Math.random() * 0.17));
    },
    [active],
  );
  return (
    <span className={styles.mark} data-active={active} aria-hidden="true">
      <svg ref={setPose} viewBox="0 0 100 112">
        {active && (
          <g className={styles.driver}>
            <clipPath id={id}>
              <path d="M280 149C216 149 180 190 178 241Q175 264 182 282C198 336 362 336 378 282Q385 264 382 241C380 190 344 149 280 149Z" />
            </clipPath>
            <path
              d="M18 86Q10 57 39 54Q59 54 76 77L64 93H25Z"
              fill="#25332c"
              stroke="#697568"
              strokeWidth="2"
            />
            <ellipse
              cx="36"
              cy="43"
              rx="29"
              ry="25"
              fill="#25312c"
              stroke="#65736a"
              strokeWidth="2"
            />
            <g transform="translate(44 43) rotate(7) scale(.217 .28) translate(-280 -235)">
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
              d="M23 68Q13 89 44 84"
              fill="none"
              stroke="#708178"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M23 68Q13 89 44 84"
              fill="none"
              stroke="#25332c"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <ellipse
              cx="17"
              cy="46"
              rx="7"
              ry="11"
              fill="#25332c"
              stroke="#697568"
              strokeWidth="2"
            />
          </g>
        )}
        {/* Project the hands and rotating spokes together in one plane. */}
        <g className={styles.wheel}>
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
              {[30, 70].map((x) => (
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
        </g>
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
