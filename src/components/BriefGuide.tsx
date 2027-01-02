"use client";
import { useRef, useState, type FormEvent } from "react";
import {
  LuArrowDownRight,
  LuCheck,
  LuMail,
  LuArrowRight,
} from "react-icons/lu";
import {
  approaches,
  draft,
  initial,
  limits,
  parseAnswers,
  requestedModule,
  scenario,
  subject,
  team,
  type Topic,
} from "@/lib/brief";
import styles from "./BriefGuide.module.scss";

const steps = [
  "Your challenge",
  "Current process",
  "Your goal",
  "Review & share",
];

export default function BriefGuide({ topic }: { topic: Topic }) {
  const [a, setAnswers] = useState(initial);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "error" | "manual"
  >("idle");
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = status === "sending";
  const selected = scenario(topic, a);
  const spec = requestedModule(topic, a.choice);
  const progress = spec
    ? ["Choose a module", "Contact details", "Review & share"]
    : steps;
  const stage = spec && step > 0 ? step - 1 : step;
  const text = draft(topic, a);
  const update = (key: keyof typeof a, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setError("");
    setConsent(false);
    setCopied(false);
  };
  function go(next: number) {
    setStep(next);
    setError("");
    setConsent(false);
    setStatus("idle");
    setCopied(false);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  function choose(choice: string) {
    if (busy) return;
    if (status === "sent") setAnswers({ ...initial, choice });
    else update("choice", choice);
    go(requestedModule(topic, choice) ? 2 : choice === "custom" ? 0 : 1);
  }
  function field(key: keyof typeof limits, label: string, placeholder: string) {
    return (
      <label>
        {label}
        <input
          type={key === "email" ? "email" : "text"}
          autoComplete={key === "email" || key === "name" ? key : "off"}
          name={key}
          placeholder={placeholder}
          required
          maxLength={limits[key]}
          value={a[key]}
          onChange={(e) => update(key, e.target.value)}
        />
      </label>
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || status === "sent") return;
    setError("");
    const form = new FormData(event.currentTarget);
    for (const [key, value] of form.entries()) {
      if (key === "notes" && !String(value).trim()) continue;
      if (
        typeof value === "string" &&
        (!value.trim() || /https?:\/\/|www\./i.test(value))
      ) {
        setError(
          "Please enter a short answer for each question without links.",
        );
        return;
      }
    }
    if (step === 0 && !selected && !spec) {
      setError("Choose a problem or describe your own.");
      return;
    }
    if (step < 2) {
      go(spec ? 2 : step + 1);
      return;
    }
    if (!parseAnswers(topic, a)) {
      setError("Check your answers and use a valid email address.");
      return;
    }
    if (step === 2) {
      go(3);
      return;
    }
    if (!consent) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(spec
            ? {
                ...initial,
                choice: a.choice,
                notes: a.notes,
                name: a.name,
                email: a.email,
              }
            : { ...a, notes: "" }),
          problem: a.choice === "custom" ? a.problem : "",
          approach: a.choice === "custom" ? a.approach : "",
          slug: topic.slug,
          consent,
          reviewed: text,
        }),
        signal: AbortSignal.timeout(35000),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setStatus("sent");
        requestAnimationFrame(() => heading.current?.focus());
        return;
      }
      if (result.error === "manual" || result.error === "delivery") {
        setStatus("manual");
        return;
      }
      setStatus("error");
      setError(
        response.status === 403
          ? "Open this form on solutioneers.in to send it, or copy your draft."
          : response.status === 429
            ? "Too many requests. Please try again later."
            : response.status === 409
              ? "This page has changed. Copy your draft before refreshing."
              : response.status === 400
                ? "Check your answers before sending."
                : "We couldn’t confirm sending. Check your inbox before retrying.",
      );
    } catch {
      setStatus("error");
      setError(
        "We couldn’t confirm sending. Check your inbox before retrying.",
      );
    }
  }
  return (
    <>
      <section className={styles.cases} aria-labelledby="cases-title">
        <p className="eyebrow">COMMON CHALLENGES</p>
        <h2 id="cases-title">What’s getting in the way?</h2>
        <div className={styles.cards}>
          {topic.cases.map(([problem, solution, measure], index) => (
            <article key={problem}>
              <span className={styles.number}>0{index + 1}</span>
              <h3>{problem}</h3>
              <p>{solution}</p>
              <div className={styles.metric}>
                <small>What to track</small>
                {measure}
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => choose(problem)}
                aria-label={`Build a brief for ${problem}`}
              >
                This is my problem <LuArrowDownRight />
              </button>
            </article>
          ))}
        </div>
        <button
          type="button"
          className={styles.custom}
          disabled={busy}
          onClick={() => choose("custom")}
        >
          My problem is different <LuArrowDownRight />
        </button>
      </section>
      <section
        id="modules"
        className={`${styles.cases} ${styles.catalogue}`}
        aria-labelledby="modules-title"
      >
        <p className="eyebrow">{topic.title} / STANDARD SOLUTIONS</p>
        <h2 id="modules-title">Already know what you need?</h2>
        <p>
          Choose a module to request its standard scope. We’ll confirm
          availability, pricing and any integration work.
        </p>
        <div className={styles.modules}>
          {topic.modules.map(([name, scope]) => (
            <button
              key={name}
              type="button"
              disabled={busy}
              onClick={() => choose(name)}
            >
              <strong>{name}</strong>
              <span>{scope}</span>
              <small>
                Request this module <LuArrowRight aria-hidden="true" />
              </small>
            </button>
          ))}
        </div>
      </section>
      <section
        id="brief"
        className={styles.guide}
        aria-labelledby="brief-title"
      >
        <div>
          <p className="eyebrow">YOUR PROJECT BRIEF</p>
          <h2>
            {spec ? (
              <>
                Your module <em>request.</em>
              </>
            ) : (
              <>
                From a problem <em>to a plan.</em>
              </>
            )}
          </h2>
          <p>
            {spec
              ? "Check the scope, add any details and review your request before sending. No purchase is required."
              : "Describe one real example. You’ll get a proposed solution, a first pilot and a way to measure it. Nothing is sent until you approve."}
          </p>
          <ol>
            {progress.map((label, i) => (
              <li key={label} aria-current={i === stage ? "step" : undefined}>
                <span>
                  {i < stage || status === "sent" ? <LuCheck /> : i + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>
        </div>
        <form className={styles.form} onSubmit={submit}>
          <p className="eyebrow">
            {status === "sent"
              ? "SHARED"
              : `STEP ${stage + 1} OF ${progress.length}`}
          </p>
          <h3 ref={heading} tabIndex={-1} id="brief-title">
            {status === "sent"
              ? "Your brief is on its way."
              : [
                  "What do you need?",
                  "How does it work today?",
                  spec
                    ? "Where should we send the details?"
                    : "What would success look like?",
                  "Review your draft",
                ][step]}
          </h3>
          {status === "sent" ? (
            <div role="status">
              <p>
                We submitted your draft for delivery to {team} and {a.email}.
                Reply all to continue the conversation.
              </p>
              <button
                type="button"
                className={styles.custom}
                onClick={() => {
                  setAnswers(initial);
                  go(0);
                }}
              >
                Create another brief <LuArrowRight />
              </button>
            </div>
          ) : (
            <>
              {step === 0 && (
                <>
                  <label>
                    Choose a standard module
                    <select
                      value={spec?.[0] ?? ""}
                      onChange={(e) => update("choice", e.target.value)}
                    >
                      <option value="">Select a module</option>
                      {topic.modules.map(([name]) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                  {spec && <p className={styles.chosen}>{spec[1]}</p>}
                  <small>Or choose a challenge</small>
                  {topic.cases.map(([problem]) => (
                    <label key={problem} className={styles.option}>
                      <input
                        type="radio"
                        name="choice"
                        required={!spec}
                        value={problem}
                        checked={a.choice === problem}
                        onChange={() => update("choice", problem)}
                      />
                      {problem}
                    </label>
                  ))}
                  <label className={styles.option}>
                    <input
                      type="radio"
                      name="choice"
                      value="custom"
                      checked={a.choice === "custom"}
                      onChange={() => update("choice", "custom")}
                    />
                    Something else
                  </label>
                  {a.choice === "custom" && (
                    <>
                      {field(
                        "problem",
                        "What’s going wrong?",
                        "Describe one problem in your own words",
                      )}
                      <label>
                        Where would a change help most?
                        <select
                          required
                          name="approach"
                          value={a.approach}
                          onChange={(e) => update("approach", e.target.value)}
                        >
                          <option value="">Choose the closest fit</option>
                          {approaches.map(([label]) => (
                            <option key={label}>{label}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                </>
              )}
              {step === 1 && (
                <>
                  <p className={styles.chosen}>{selected?.[0]}</p>
                  {field(
                    "work",
                    "Who handles this and what tools do they use?",
                    "Our team checks a spreadsheet every morning",
                  )}
                  {field(
                    "impact",
                    "How often does this happen and what does it cost you?",
                    "We lose about two hours each Friday",
                  )}
                  <small>
                    Leave out personal records, confidential information and
                    passwords.
                  </small>
                </>
              )}
              {step === 2 && (
                <>
                  {spec ? (
                    <>
                      <div className={styles.scope}>
                        <strong>{spec[0]}</strong>
                        <p>{spec[1]}</p>
                      </div>
                      <label>
                        Anything to add? (optional)
                        <textarea
                          name="notes"
                          rows={3}
                          maxLength={limits.notes}
                          value={a.notes}
                          placeholder="Existing software, locations, users or preferred product"
                          onChange={(e) => update("notes", e.target.value)}
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      {field(
                        "goal",
                        "What change would make the biggest difference?",
                        "Describe the outcome and your target",
                      )}
                      <small>One way to measure it — {selected?.[2]}</small>
                    </>
                  )}
                  {field("name", "Your name", "Full name")}
                  {field(
                    "email",
                    "Your email for the shared copy",
                    "you@company.com",
                  )}
                  <small>You can review the draft before sending.</small>
                </>
              )}
              {step === 3 && (
                <>
                  <div className={styles.preview}>
                    {text.split("\n\n").map((block, i) => {
                      const [title, body] = block.split("\n");
                      return (
                        <div key={i}>
                          <strong>{title}</strong>
                          {body && <p>{body}</p>}
                        </div>
                      );
                    })}
                  </div>
                  <button
                    className={styles.copy}
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(text);
                        setCopied(true);
                      } catch {
                        setError("Select the draft above to copy it manually.");
                      }
                    }}
                  >
                    {copied ? "Copied" : "Copy draft"}
                  </button>
                  <label className={styles.option}>
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      disabled={busy}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    Share this draft with {team} and copy me at {a.email.trim()}{" "}
                    in the same email.
                  </label>
                  <small>
                    Both recipients will see your answers and email address.{" "}
                    <a href="/privacy" target="_blank" rel="noreferrer">
                      Privacy policy
                    </a>
                  </small>
                </>
              )}
              {error && <p role="alert">{error}</p>}
              {status === "manual" && (
                <p role="alert">
                  Automatic email is unavailable. Your draft hasn’t been sent.
                  Open it in your email app and send it from there.
                </p>
              )}
              <div className={styles.actions}>
                {step > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => go(spec && step === 2 ? 0 : step - 1)}
                  >
                    Back
                  </button>
                )}
                {status === "manual" && consent ? (
                  <a
                    className="button"
                    href={`mailto:${team}?cc=${encodeURIComponent(a.email.trim())}&subject=${encodeURIComponent(subject(topic))}&body=${encodeURIComponent(text)}`}
                  >
                    Open email app <LuMail />
                  </a>
                ) : (
                  <button
                    key={step}
                    type="submit"
                    className="button"
                    disabled={busy || (step === 3 && !consent)}
                  >
                    {busy
                      ? "Sending…"
                      : step === 3
                        ? "Email both of us"
                        : step === 2
                          ? "Create draft"
                          : "Next"}
                    {step === 3 ? <LuMail /> : <LuArrowRight />}
                  </button>
                )}
              </div>
            </>
          )}
        </form>
      </section>
    </>
  );
}
