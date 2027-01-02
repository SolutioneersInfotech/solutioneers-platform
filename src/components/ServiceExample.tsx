import {
  LuArrowRight,
  LuBot,
  LuCheck,
  LuFileText,
  LuPackage,
  LuShoppingBag,
} from "react-icons/lu";
import styles from "./ServiceExample.module.scss";

const examples = {
  build: {
    description: "Example registration file with all three documents checked.",
    preview: (
      <div className={styles.filing}>
        <div className={styles.paper}>
          <LuFileText />
          <LuCheck />
        </div>
        <div>
          <b>Registration file</b>
          <small>3 of 3 documents verified</small>
        </div>
        <div className={styles.seal}>
          <LuCheck />
        </div>
      </div>
    ),
  },
  palette: {
    description:
      "Sample identity for Forma with a geometric logo, wordmark and colour palette.",
    preview: (
      <div className={styles.identity}>
        <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
          <path d="M2 38V17A15 15 0 0 1 17 2H38L28 12H17A5 5 0 0 0 12 17V28Z" />
          <path d="M16 38V21a5 5 0 0 1 5-5h17L28 26h-2v2Z" />
        </svg>
        Forma
        <div className={styles.swatches}>
          {["#243629", "#a9c49b", "#edb091", "#ffe4bd"].map((color) => (
            <i key={color} style={{ background: color }} />
          ))}
        </div>
      </div>
    ),
  },
  code: {
    description: "Example of a streamlined checkout for a pair of headphones.",
    preview: (
      <div className={styles.checkout}>
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <path
            d="M9 37V28a21 21 0 0 1 42 0v9"
            stroke="#282d38"
            strokeWidth="6"
            fill="none"
          />
          <path
            d="M10 27a20 20 0 0 1 40 0"
            stroke="#8a8d97"
            strokeWidth="2"
            fill="none"
          />
          {[0, 1].map((i) => (
            <g
              key={i}
              transform={i ? "translate(60 0) scale(-1 1)" : undefined}
            >
              <g transform="rotate(-15 13 41)">
                <rect
                  x="4"
                  y="31"
                  width="14"
                  height="21"
                  rx="7"
                  fill="#505566"
                />
                <rect
                  x="11"
                  y="28"
                  width="11"
                  height="27"
                  rx="5"
                  fill="#171923"
                />
                <path d="M14 32v18" stroke="#666b7b" strokeLinecap="round" />
              </g>
            </g>
          ))}
        </svg>
        <div>
          <b>Studio One</b>
          <small>₹4,990</small>
        </div>
        <span>
          Checkout <LuArrowRight />
        </span>
      </div>
    ),
  },
  growth: {
    description:
      "Sample campaign dashboard showing weekly enquiries from search.",
    preview: (
      <div className={styles.chart}>
        <div>
          <small>Search enquiries</small>
          <b>
            48 <em>↗ 20%</em>
          </b>
        </div>
        <svg viewBox="0 0 180 60" aria-hidden="true">
          <defs>
            <linearGradient id="enquiry-fill" x2="0" y2="1">
              <stop stopColor="#caf878" stopOpacity=".4" />
              <stop offset="1" stopColor="#caf878" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 12H180M0 32H180M0 52H180"
            stroke="#415045"
            strokeDasharray="3 4"
          />
          <path
            d="M1 49Q12 48 22 39T44 38T68 31T90 29T113 23T138 19T158 14L174 6V60H1Z"
            fill="url(#enquiry-fill)"
          />
          <path
            d="M1 49Q12 48 22 39T44 38T68 31T90 29T113 23T138 19T158 14L174 6"
            stroke="#caf878"
            strokeWidth="2.5"
            fill="none"
          />
          <circle
            cx="174"
            cy="6"
            r="4"
            fill="#caf878"
            stroke="#263328"
            strokeWidth="2"
          />
        </svg>
      </div>
    ),
  },
  connect: {
    description:
      "A new order automatically updates stock and prepares the shipment.",
    preview: (
      <div className={styles.sync}>
        <span>
          <LuShoppingBag />
          Order in
        </span>
        <i />
        <span>
          <LuCheck />
          Stock synced
        </span>
        <i />
        <span>
          <LuPackage />
          Ready to ship
        </span>
      </div>
    ),
  },
  flow: {
    description:
      "A support assistant answers a delivery question using order details.",
    preview: (
      <div className={styles.chat}>
        <span>Where’s my order?</span>
        <div>
          <LuBot />
          <span>Out for delivery today by 5 pm.</span>
        </div>
      </div>
    ),
  },
};

export type ServiceEffect = keyof typeof examples;

export default function ServiceExample({ effect }: { effect: ServiceEffect }) {
  const example = examples[effect];
  return (
    <div className={styles.example} role="img" aria-label={example.description}>
      {example.preview}
    </div>
  );
}
