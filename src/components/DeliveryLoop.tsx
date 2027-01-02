import styles from "./DeliveryLoop.module.scss";

const path =
  "M200 52 C51 52 51 268 200 268 C320 268 400 52 520 52 C669 52 669 268 520 268 C400 268 320 52 200 52Z";
const stages = [
  ["Plan", 200, 52, 200, 25],
  ["Build", 88.25, 160, 40, 167],
  ["Test", 200, 268, 200, 307],
  ["Release", 520, 52, 520, 25],
  ["Monitor", 631.75, 160, 681, 167],
  ["Learn", 520, 268, 520, 307],
] as const;

export default function DeliveryLoop() {
  return (
    <div className={styles.intro}>
      <div>
        <p className="eyebrow">HOW WE WORK</p>
        <h2>
          Agile development.
          <br />
          <em>Continuous delivery.</em>
        </h2>
        <p className={styles.summary}>
          You see working software in short sprints. Each release gives us real
          feedback to guide what we build next.
        </p>
      </div>
      <svg
        className={styles.loop}
        viewBox="0 0 720 320"
        role="img"
        aria-label="Plan, build and test. Release, monitor and learn. Feed those insights back into planning."
      >
        <g fill="none" strokeLinecap="round">
          <path d={path} stroke="#baff5a" opacity=".055" strokeWidth="24" />
          <path d={path} stroke="#63894d" strokeWidth="2" />
          <path
            d={path}
            className={styles.trail}
            pathLength="100"
            strokeWidth="4"
            strokeDasharray="7 93"
          />
          <path
            d={path}
            className={styles.pulse}
            pathLength="100"
            strokeWidth="9"
            strokeDasharray=".01 99.99"
          />
        </g>
        <g textAnchor="middle" fill="#dce6da" fontSize="19">
          {stages.map(([name, x, y, tx, ty]) => (
            <g key={name} className={styles.checkpoint}>
              <circle
                cx={x}
                cy={y}
                r="8"
                fill="#151c18"
                stroke="#cbf785"
                strokeWidth="2"
              />
              <circle cx={x} cy={y} r="3" fill="#cbf785" />
              <text
                className={name === "Monitor" ? styles.monitor : undefined}
                x={tx}
                y={ty}
              >
                {name}
              </text>
            </g>
          ))}
          <g fontSize="24" fill="var(--lime)" fontWeight="600">
            <text x="205" y="168">
              Development
            </text>
            <text x="515" y="168">
              Delivery
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
