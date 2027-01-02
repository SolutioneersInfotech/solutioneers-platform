const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function load(file, dependencies = {}, env = {}) {
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, "../src", file + ".ts"), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  new Function("exports", "require", "process", code)(
    exports,
    (key) => {
      if (!Object.hasOwn(dependencies, key)) throw new Error(key);
      return dependencies[key];
    },
    { env },
  );
  return exports;
}

const offerings = load("lib/offerings");
const topics = load("lib/briefTopics", {
  "./standardModules": load("lib/standardModules"),
  "./offerings": offerings,
  "./industryCases": load("lib/industryCases"),
  "./serviceCases": load("lib/serviceCases"),
});
const brief = load("lib/brief");
const topic = topics.findTopic("manufacturing");
const answers = {
  ...brief.initial,
  choice: topic.cases[0][0],
  name: "Example Visitor",
  email: "visitor@example.com",
  work: "The storekeeper checks a register.",
  impact: "Two stalled shifts a week.",
  goal: "No missed stock alerts.",
};
const body = {
  ...answers,
  slug: topic.slug,
  consent: true,
  reviewed: brief.draft(topic, answers),
};

function harness({ fail = false, configured = true, limit = false } = {}) {
  const sent = [];
  const env = configured ? { MONGODB_URI: "test", RESEND_API_KEY: "test" } : {};
  const auth = load(
    "lib/editor-auth",
    {
      "server-only": {},
      "node:crypto": require("node:crypto"),
      "next/headers": {},
      "next/server": {},
      "@/lib/db": {},
      "@/lib/models/Editorial": {
        EditorialRate: {
          findOneAndUpdate: async () => ({ count: limit ? 200 : 1 }),
        },
      },
    },
    env,
  );
  const route = load(
    "app/api/brief/route",
    {
      resend: {
        Resend: class {
          emails = {
            send: async (payload, options) => {
              sent.push({ payload, options });
              return fail
                ? { error: { message: "Failed" } }
                : { data: { id: "test" } };
            },
          };
        },
      },
      "@/lib/db": { connectDB: async () => {} },
      "@/lib/brief": brief,
      "@/lib/briefTopics": topics,
      "@/lib/editor-auth": auth,
    },
    env,
  );
  const submit = (data, origin = "https://solutioneers.in") =>
    route.POST(
      new Request("https://solutioneers.in/api/brief", {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify(data),
      }),
    );
  return { sent, submit };
}

test("all offerings provide three distinct problems, approaches and measures", () => {
  const entries = [...offerings.industries, ...offerings.serviceGroups];
  assert.equal(entries.length, 16);
  for (const entry of entries) {
    const t = topics.findTopic(entry.slug);
    assert.equal(t.cases.length, 3);
    assert.ok(t.pilot.length > 50);
    assert.equal(new Set(t.cases.map((c) => c[0])).size, 3);
    for (const [choice, solution, measure] of t.cases) {
      const data = brief.parseAnswers(t, { ...answers, choice });
      const result = brief.draft(t, data);
      for (const field of [
        t.title,
        choice,
        solution,
        measure,
        data.work,
        data.goal,
        data.impact,
      ])
        assert.ok(result.includes(field));
    }
  }
});
test("custom challenges use each chosen approach and retain the visitor’s own problem", async () => {
  for (const [approach, solution, measure] of brief.approaches) {
    const a = {
      ...answers,
      choice: "custom",
      problem: "Tool calibration logs are missing.",
      approach,
    };
    const reviewed = brief.draft(topic, a);
    for (const value of [a.problem, solution, measure])
      assert.ok(reviewed.includes(value));
    const h = harness();
    assert.equal((await h.submit({ ...body, ...a, reviewed })).status, 200);
    assert.equal(h.sent[0].payload.text, reviewed);
  }
});
test("one shared message matches the reviewed draft with a stable retry key", async () => {
  const h = harness();
  assert.equal((await h.submit(body)).status, 200);
  assert.equal(h.sent.length, 1);
  const { payload, options } = h.sent[0];
  assert.equal(payload.to, "info@solutioneers.in");
  assert.equal(payload.cc, answers.email);
  assert.equal(payload.text, body.reviewed);
  await h.submit(body);
  assert.equal(h.sent[1].options.idempotencyKey, options.idempotencyKey);
});
test("invalid, changed, unapproved and cross-site drafts never send", async () => {
  const h = harness();
  for (const change of [
    { consent: false },
    { action: "unknown" },
    { slug: "missing" },
    { reviewed: "changed" },
    { goal: " " },
    { email: "invalid" },
    { email: "a@test.com,b@test.com" },
    { choice: "custom" },
    { work: "x".repeat(451) },
    { choice: "unknown" },
  ]) {
    assert.ok(
      [400, 409].includes((await h.submit({ ...body, ...change })).status),
    );
  }
  assert.equal((await h.submit(body, "https://other.example")).status, 403);
  assert.equal(h.sent.length, 0);
});
test("unconfigured, limited and failed deliveries never report success", async () => {
  for (const [options, status] of [
    [{ configured: false }, 503],
    [{ limit: true }, 429],
    [{ fail: true }, 502],
  ]) {
    const h = harness(options);
    const res = await h.submit(body);
    assert.equal(res.status, status);
    assert.ok(!(await res.json()).success);
    if (!options.fail) assert.equal(h.sent.length, 0);
  }
});

test("standard modules skip diagnosis and send only the selected scope and contact details", async () => {
  for (const entry of [...offerings.industries, ...offerings.serviceGroups]) {
    const t = topics.findTopic(entry.slug);
    assert.equal(new Set(t.modules.map(([name]) => name)).size, 6);
    for (const [choice, scope] of t.modules) {
      const a = {
        ...brief.initial,
        name: answers.name,
        email: answers.email,
        choice,
      };
      const reviewed = brief.draft(t, a);
      assert.ok(reviewed.includes(choice) && reviewed.includes(scope));
      assert.ok(!reviewed.includes("Current workflow"));
      const h = harness();
      const res = await h.submit({
        ...a,
        slug: t.slug,
        reviewed,
        consent: true,
      });
      assert.equal(res.status, 200);
      assert.equal(h.sent[0].payload.text, reviewed);
    }
  }
});
test("module details are reviewed, valid only for their own topic, and exclude stale answers", () => {
  const data = {
    ...answers,
    choice: topic.modules[0][0],
    notes: "Connect with our existing stock system",
  };
  const text = brief.draft(topic, data);
  assert.ok(text.includes(data.notes) && !text.includes(answers.work));
  assert.equal(brief.parseAnswers(topics.findTopic("education"), data), null);
  assert.equal(
    brief.parseAnswers(topic, { ...data, notes: "x".repeat(451) }),
    null,
  );
});

test("creating a draft emails only the team inbox with a separate retry key", async () => {
  const h = harness();
  const create = {
    ...body,
    action: "create",
    cc: answers.email,
    to: answers.email,
  };
  for (const data of [create, create, { ...body, action: "share" }])
    assert.equal((await h.submit(data)).status, 200);
  const [first, retry, shared] = h.sent;
  assert.equal(first.payload.to, "solutioneers.infotech@gmail.com");
  assert.equal(first.payload.cc, undefined);
  assert.equal(first.payload.bcc, undefined);
  assert.equal(first.payload.text, body.reviewed);
  assert.equal(first.options.idempotencyKey, retry.options.idempotencyKey);
  assert.notEqual(first.options.idempotencyKey, shared.options.idempotencyKey);
  assert.equal(shared.payload.to, "info@solutioneers.in");
  assert.equal(shared.payload.cc, answers.email);
});
