import assert from "node:assert/strict";
const endpoint = new URL(
  "/api/chat",
  process.env.SOL_TEST_ORIGIN || "http://localhost:3000",
);
async function ask(...turns) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: turns.map((text) => ({ role: "user", text })),
    }),
  });
  assert.equal(res.status, 200);
  return res.json();
}
for (const [query, path] of [
  ["What is DocAstra?", "/products"],
  ["How do I delete my data?", "/data-deletion"],
  ["What do you offer for healthcare?", "/industries/healthcare"],
  ["CRM", "/services/erp-and-crm"],
  ["What is your privacy policy?", "/privacy"],
]) {
  const result = await ask(query);
  assert.ok(result.reply);
  assert.equal(result.sources?.[0]?.url, path, query);
  console.log(query, path, result.mode);
}
const turns = [
  "Plan my project",
  "Build a website",
  "My customers",
  "Next quarter",
];
for (let i = 1; i < 4; i++)
  assert.ok(
    (await ask(...turns.slice(0, i))).suggestedTopics.includes(turns[i]),
  );
const summary = await ask(...turns);
assert.match(
  summary.handoffBrief,
  /Goal: Build a website\nAudience: My customers\nTimeline: Next quarter/,
);
assert.ok(!summary.openEmailForm);
console.log("Guided project brief ready for review");
