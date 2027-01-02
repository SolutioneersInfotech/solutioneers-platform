import type { ModuleSpec } from "./standardModules";
export type Scenario = readonly [
  problem: string,
  solution: string,
  measure: string,
];
export type Topic = {
  title: string;
  slug: string;
  pilot: string;
  modules: readonly ModuleSpec[];
  cases: readonly Scenario[];
};

export const approaches = [
  [
    "Delays or missed follow-ups",
    "Give each request an owner and a due date. Flag overdue work in a shared queue and notify a backup owner.",
    "Time from request to completion",
  ],
  [
    "Duplicate work or errors",
    "Capture each record once, check required fields and sync it to the next tool. Route conflicts to a person before overwriting anything.",
    "Corrections per 100 records",
  ],
  [
    "Poor visibility",
    "Create one status view with the last update, next action and responsible team. Flag stale records for review.",
    "Time spent chasing updates",
  ],
  [
    "Customers dropping out",
    "Trace the steps from first enquiry to completion. Simplify the step where people leave and test it with a small customer group.",
    "Completion rate",
  ],
  [
    "Something else",
    "Walk through a recent example with the people involved. Sketch the smallest change that would meet the stated goal and test it on one real case before building further.",
    "Progress against the stated goal",
  ],
] as const;

export const initial = {
  choice: "",
  notes: "",
  problem: "",
  approach: "",
  work: "",
  impact: "",
  goal: "",
  name: "",
  email: "",
};
export type Answers = typeof initial;
export const limits = {
  notes: 450,
  problem: 300,
  work: 450,
  impact: 300,
  goal: 300,
  name: 90,
  email: 254,
};
export function scenario(topic: Topic, a: Answers): Scenario | undefined {
  if (a.choice === "custom") {
    const item = approaches.find(([label]) => label === a.approach);
    if (item && a.problem.trim()) return [a.problem.trim(), item[1], item[2]];
    return;
  }
  return topic.cases.find(([problem]) => problem === a.choice);
}

export function requestedModule(topic: Topic, choice: string) {
  return topic.modules.find(([name]) => name === choice);
}

export function draft(topic: Topic, a: Answers) {
  const spec = requestedModule(topic, a.choice);
  if (spec)
    return [
      topic.title + " · Standard module request",
      "Prepared for " + a.name.trim() + " <" + a.email.trim() + ">",
      "Requested module\n" + spec[0],
      "Standard scope\n" + spec[1],
      ...(a.notes.trim() ? ["Additional requirements\n" + a.notes.trim()] : []),
      "Next step\nPlease confirm whether an existing module fits, what setup or integration is needed, and the estimated cost and timeline. Flag any gaps before proposing custom work.",
    ].join("\n\n");
  const item = scenario(topic, a);
  if (!item) return "";
  const [problem, solution, measure] = item;
  return [
    topic.title + " · Problem and solution draft",
    "Prepared for " + a.name.trim() + " <" + a.email.trim() + ">",
    "What’s going wrong\n" + problem,
    "Current workflow\n" + a.work.trim(),
    "Impact\n" + a.impact.trim(),
    "Desired result\n" + a.goal.trim(),
    "Proposed approach\n" + solution,
    "First pilot\n" + topic.pilot,
    "Suggested measure\n" + measure,
    "Next step\nReply all to agree on the pilot scope, owner and success criteria. This is a starting point for discussion.",
  ].join("\n\n");
}

export function parseAnswers(
  topic: Topic,
  body: Record<string, unknown>,
): Answers | null {
  const a = { ...initial };
  for (const key of Object.keys(initial) as (keyof Answers)[]) {
    const raw = key === "notes" ? (body[key] ?? "") : body[key];
    if (typeof raw !== "string") return null;
    a[key] = raw.trim();
  }
  const spec = requestedModule(topic, a.choice);
  if (!spec && !scenario(topic, a)) return null;
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    if (key === "notes" && (!spec || !a.notes)) continue;
    if (spec && ["work", "impact", "goal"].includes(key)) continue;
    if (key === "problem" && a.choice !== "custom") continue;
    const value = a[key];
    if (
      !value ||
      value.length > limits[key] ||
      /[\r\n]/.test(value) ||
      /https?:\/\/|www\./i.test(value)
    )
      return null;
  }
  if (!/^[a-zA-Z0-9._%+'-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(a.email))
    return null;
  return a;
}

export const team = "info@solutioneers.in";
export function subject(topic: Topic) {
  return "Solutioneers | " + topic.title + " project brief";
}
