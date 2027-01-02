const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const ts = require("typescript");

// Exercise the actual handlers with isolated provider/database boundaries.
// No network requests or real emails are made by these regression checks.
function load(file, mocks, env = {}) {
  const module = { exports: {} };
  const source = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, "..", file), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  vm.runInNewContext(source, {
    module,
    exports: module.exports,
    process: { env },
    console: { error() {} },
    require(name) {
      if (!(name in mocks)) throw new Error("Unexpected dependency: " + name);
      return mocks[name];
    },
  });
  return module.exports;
}
function harness({
  emailFailure = false,
  databaseFailure = false,
  confirmationFailure = false,
  env = { RESEND_API_KEY: "test", MONGODB_URI: "test" },
} = {}) {
  const pending = [];
  const calls = [];
  const saved = [];
  const notices = [];
  const next = {
    after: (callback) => pending.push(callback),
    NextResponse: {
      json: (body, options) => ({ body, status: options.status }),
    },
  };
  const email = load(
    "src/lib/email.ts",
    {
      resend: {
        Resend: class {
          emails = {
            send: async (payload, options) => {
              calls.push({ payload, options });
              if (calls.length === 1 && emailFailure)
                return {
                  error: { message: "The example.com domain is not verified" },
                };
              if (calls.length > 1 && confirmationFailure)
                throw new Error("Confirmation unavailable");
              return { data: { id: "accepted" }, error: null };
            },
          };
        },
      },
      "@react-email/components": { render: async () => "<p>Enquiry</p>" },
      "@/../emails/ContactEmail": { default: (fields) => notices.push(fields) },
      "next/server": next,
    },
    env,
  );
  const route = load(
    "src/app/api/contact/route.ts",
    {
      "next/server": next,
      "@/lib/email": email,
      "@/lib/db": {
        connectDB: async () => {
          if (databaseFailure) throw new Error("Database unavailable");
        },
      },
      "@/lib/models/Contact": {
        Contact: {
          create: async (fields) => {
            saved.push(fields);
            return { _id: "saved" };
          },
        },
      },
    },
    env,
  );
  return { route, pending, calls, saved, notices, writes: () => saved.length };
}
const data = {
  name: "Test",
  email: "test@example.com",
  service: "web-development",
  budget: "not-sure",
  message: "Enquiry",
  submissionId: "12345678-1234-1234-1234-123456789abc",
};
const request = (body) => ({ json: async () => body });
test("accepted enquiry responds before confirmation or database work", async () => {
  const h = harness();
  const response = await h.route.POST(request(data));
  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(h.calls.length, 1);
  assert.equal(h.writes(), 0);
  assert.equal(h.pending.length, 2);
  assert.equal(
    h.calls[0].options.idempotencyKey,
    "enquiry/" + data.submissionId,
  );
  await Promise.all(h.pending.map((task) => task()));
  assert.equal(h.calls.length, 2);
  assert.equal(h.writes(), 1);
});
test("secondary failures cannot turn an accepted enquiry into failure", async () => {
  const h = harness({ databaseFailure: true, confirmationFailure: true });
  const response = await h.route.POST(request(data));
  await Promise.all(h.pending.map((task) => task()));
  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
});
test("failed email falls back to database before confirming success", async () => {
  const h = harness({ emailFailure: true });
  const response = await h.route.POST(request(data));
  assert.equal(response.status, 201);
  assert.equal(response.body.delivery, "database");
  assert.equal(h.writes(), 1);
});
test("failed sole delivery channel is not reported as success", async () => {
  const h = harness({ emailFailure: true, env: { RESEND_API_KEY: "test" } });
  const response = await h.route.POST(request(data));
  assert.equal(response.status, 503);
  assert.equal(response.body.code, "EMAIL_DOMAIN_NOT_VERIFIED");
});
test("missing configuration and invalid input do not send emails", async () => {
  const h = harness({ env: {} });
  assert.equal((await h.route.POST(request(data))).status, 503);
  assert.equal((await h.route.POST(request({}))).status, 400);
  assert.equal(h.calls.length, 0);
});

test("new service choices and optional phone reach the team and storage", async () => {
  for (const service of ["devops-devsecops", "security-audit", "data-science", "machine-learning"]) {
    const h = harness();
    const phone = "+1 202 555 0142";
    const response = await h.route.POST(request({ ...data, service, phone }));
    assert.equal(response.status, 201);
    await Promise.all(h.pending.map((task) => task()));
    for (const fields of [h.saved[0], h.notices[0]]) {
      assert.equal(fields.phone, phone);
      assert.equal(fields.service, service);
    }
  }
});
