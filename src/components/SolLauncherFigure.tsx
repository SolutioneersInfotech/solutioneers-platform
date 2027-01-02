import { useId } from "react";
import styles from "./SolLauncher.module.scss";

// The clip paths use the original artwork's 560 × 560 coordinate system.
// Reuse the same bitmap for the moving parts so Sol keeps the hero's finish.
export default function SolLauncherFigure() {
  const id = useId();
  const part = (name: string) => `url(#${id}-${name})`;
  return (
    <svg
      className={styles.figure}
      viewBox="0 0 560 560"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <image
          id={`${id}-art`}
          href="/sol-figurine.webp"
          width="560"
          height="560"
        />
        <clipPath id={`${id}-body`}>
          <path d="M280 149C216 149 180 190 178 241Q175 264 182 282L179 317Q173 302 159 313C139 325 113 388 129 398Q149 412 179 347C184 414 214 461 280 461S376 414 381 347L378 282Q385 264 382 241C380 190 344 149 280 149Z" />
        </clipPath>
        <clipPath id={`${id}-arm`}>
          <path d="M381 347Q411 412 431 398C447 388 421 325 401 313Q379 299 378 327Z" />
        </clipPath>
        <clipPath id={`${id}-eye`}>
          <rect x="306" y="229" width="25" height="37" rx="12" />
        </clipPath>
        <radialGradient id={`${id}-light`}>
          <stop stopColor="#ecffb6" />
          <stop offset="0.4" stopColor="#c8fa60" stopOpacity=".65" />
          <stop offset="1" stopColor="#bcff54" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className={styles.robot}>
        <g className={styles.star}>
          <circle cx="280" cy="104" r="62" fill={part("light")} opacity=".4" />
          <path
            d="M280 80V128M259 92L301 116M259 116L301 92"
            stroke="#ddffa2"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
        <ellipse
          className={styles.jet}
          cx="280"
          cy="460"
          rx="86"
          ry="64"
          fill={part("light")}
          opacity="0"
        />
        <use
          href={`#${id}-art`}
          clipPath={part("arm")}
          className={styles.waveArm}
        />
        <use href={`#${id}-art`} clipPath={part("body")} />
        <rect x="305" y="228" width="27" height="39" rx="13" fill="#18211a" />
        <use
          href={`#${id}-art`}
          clipPath={part("eye")}
          className={styles.wink}
        />
      </g>
    </svg>
  );
}
