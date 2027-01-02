import styles from "./ProcessIcon.module.scss";

const symbols = {
  Discover: (
    <>
      <path d="M8 19 3 22v-6a9 9 0 0 1 8-13h2a9 9 0 0 1 0 18h-2Z" />
      <g className={styles.voice}>
        <path d="M7 11v2" />
        <path d="M10.3 9v6" />
        <path d="M13.7 10v4" />
        <path d="M17 11v2" />
      </g>
    </>
  ),
  Define: (
    <>
      <path d="M6 5h10a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h10" opacity=".4" />
      <path
        className={styles.route}
        pathLength="1"
        d="M6 5h10a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h10"
      />
      <circle cx="4" cy="5" r="2" />
      <circle cx="20" cy="19" r="2" />
    </>
  ),
  Deliver: (
    <>
      <g className={styles.code}>
        <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />
      </g>
      <path className={styles.check} pathLength="1" d="m4 12 5 5L20 6" />
    </>
  ),
  Evolve: (
    <>
      <g className={styles.bars}>
        <path d="M4 21v-4" />
        <path d="M9 21v-8" />
        <path d="M14 21v-6" />
        <path d="M19 21V10" />
      </g>
      <path
        className={styles.trend}
        pathLength="1"
        d="m2 13 7-7 5 4 7-7m-5 0h5v5"
      />
    </>
  ),
};

export default function ProcessIcon({ step }: { step: keyof typeof symbols }) {
  return (
    <div className="process-icon" aria-hidden="true">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {symbols[step]}
      </svg>
    </div>
  );
}
