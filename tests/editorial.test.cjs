const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");
const ts = require("typescript");

function load(file, mocks, env = {}) {
  const module = { exports: {} };
  const source = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, "..", file), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    },
  ).outputText;
  vm.runInNewContext(source, {
    module,
    exports: module.exports,
    process: { env },
    Buffer,
    URL,
    console: { error() {} },
    require(name) {
      if (!(name in mocks)) throw new Error(`Unexpected import ${name}`);
      return mocks[name];
    },
  });
  return module.exports;
}
function matches(row, filter) {
  return Object.entries(filter).every(([key, value]) => {
    if (key === "$or") return value.some((f) => matches(row, f));
    if (value && typeof value === "object" && !(value instanceof Date)) {
      if ("$gt" in value) return row[key] > value.$gt;
      if ("$lt" in value) return row[key] < value.$lt;
      if ("$ne" in value) return row[key] !== value.$ne;
      if ("$in" in value) return value.$in.includes(row[key]);
    }
    return String(row[key]) === String(value);
  });
}
function model() {
  const rows = [];
  function update(row, changes) {
    Object.assign(row, changes.$set || {});
    for (const [key, count] of Object.entries(changes.$inc || {}))
      row[key] = (row[key] || 0) + count;
    return row;
  }
  return {
    rows,
    async create(value) {
      const row = {
        _id: crypto.randomBytes(12).toString("hex"),
        attempts: 0,
        version: 0,
        status: "draft",
        ...value,
      };
      rows.push(row);
      return row;
    },
    async findOne(filter) {
      return rows.find((row) => matches(row, filter)) || null;
    },
    async findById(id) {
      return rows.find((row) => String(row._id) === String(id));
    },
    async findOneAndUpdate(filter, changes, options = {}) {
      let row = rows.find((row) => matches(row, filter));
      if (!row && options.upsert) {
        row = {
          ...filter,
          ...(changes.$setOnInsert || {}),
          _id: filter._id || crypto.randomBytes(12).toString("hex"),
        };
        rows.push(row);
      }
      return row ? update(row, changes) : null;
    },
    async findOneAndDelete(filter) {
      const i = rows.findIndex((row) => matches(row, filter));
      return i < 0 ? null : rows.splice(i, 1)[0];
    },
    async deleteOne(filter) {
      const row = await this.findOneAndDelete(filter);
      return { deletedCount: row ? 1 : 0 };
    },
    async updateOne(filter, changes) {
      const row = rows.find((row) => matches(row, filter));
      if (row) update(row, changes);
      return { modifiedCount: row ? 1 : 0 };
    },
    async countDocuments(filter) {
      return rows.filter((row) => matches(row, filter)).length;
    },
    find(filter) {
      let result = rows.filter((row) => matches(row, filter));
      const query = {
        sort() {
          return query;
        },
        skip(n) {
          result = result.slice(n);
          return query;
        },
        limit(n) {
          result = result.slice(0, n);
          return query;
        },
        select() {
          return query;
        },
        then(resolve, reject) {
          return Promise.resolve(result).then(resolve, reject);
        },
      };
      return query;
    },
  };
}
const valid = {
  title: "How useful automation works",
  description:
    "A practical introduction to choosing an automation that helps your team.",
  category: "Automation",
  sections: [
    {
      heading: "Start with the process",
      paragraphs: ["Understand the workflow before you choose your tools."],
    },
  ],
};
const request = (body, origin = "https://solutioneers.in") =>
  new Request("https://solutioneers.in/api/editor/auth", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const content = load("src/lib/editor-content.ts", {});

function harness() {
  const env = {
    NODE_ENV: "production",
    ARTICLE_AUTH_SECRET: "test-secret-only-".repeat(4),
    ARTICLE_ADMIN_EMAILS: "admin@example.com",
    RESEND_API_KEY: "test",
  };
  const models = Object.fromEntries(
    [
      "EditorialUser",
      "EditorialSession",
      "EditorialChallenge",
      "EditorialRate",
      "EditorialArticle",
    ].map((key) => [key, model()]),
  );
  const cookies = new Map();
  const jar = {
    get: (key) => cookies.get(key),
    set: (key, value, options) => cookies.set(key, { value, options }),
    delete: (key) => cookies.delete(key),
  };
  const messages = [];
  const mocks = {
    "server-only": {},
    "node:crypto": crypto,
    "next/headers": { cookies: async () => jar },
    "next/server": {
      NextResponse: {
        json: (body, options) => ({
          body,
          status: options.status,
          headers: options.headers,
        }),
      },
    },
    "@/lib/db": { connectDB: async () => {} },
    "@/lib/models/Editorial": models,
  };
  const auth = load("src/lib/editor-auth.ts", mocks, env);
  const route = load(
    "src/app/api/editor/auth/route.ts",
    {
      ...mocks,
      "@/lib/editor-auth": auth,
      resend: {
        Resend: class {
          emails = {
            send: async (message) => {
              messages.push(message);
              return { data: { id: "sent" } };
            },
          };
        },
      },
    },
    env,
  );
  const articles = load(
    "src/app/api/editor/articles/route.ts",
    {
      ...mocks,
      "@/lib/editor-auth": auth,
      "@/lib/editor-content": content,
      "@/content/articles.json": [],
      mongoose: {
        Types: {
          ObjectId: class {
            constructor(value) {
              this.value = value;
            }
            toString() {
              return this.value;
            }
          },
        },
      },
    },
    env,
  );
  const publicArticles = load(
    "src/lib/articles.ts",
    {
      ...mocks,
      react: { cache: (fn) => fn },
      "@/content/articles.json": [
        {
          ...valid,
          slug: "starter",
          author: "Solutioneers",
          published: true,
          publishedAt: "2026-12-01",
        },
      ],
    },
    { MONGODB_URI: "mock" },
  );
  async function signIn(email = "writer@example.com") {
    const sent = await route.POST(
      request({ action: "request", email, name: "Test Writer" }),
    );
    assert.equal(sent.status, 200);
    const code = messages.at(-1).text.match(/code is (\d{6})/)[1];
    const verified = await route.POST(
      request({ action: "verify", challenge: sent.body.challenge, code }),
    );
    assert.equal(verified.status, 200);
    return { challenge: sent.body.challenge, code };
  }
  return {
    env,
    models,
    cookies,
    messages,
    auth,
    route,
    articles,
    publicArticles,
    signIn,
  };
}

test("publication validation accepts structured plain text and rejects invalid or oversized input", () => {
  assert.equal(content.validateContent(valid, true).title, valid.title);
  assert.throws(() =>
    content.validateContent({ ...valid, sections: [] }, true),
  );
  assert.throws(() => content.validateContent({ ...valid, title: "x" }, true));
  assert.throws(() =>
    content.validateContent(
      {
        ...valid,
        sections: [{ heading: "x", paragraphs: ["x".repeat(8001)] }],
      },
      true,
    ),
  );
  assert.throws(() =>
    content.validateContent({ ...valid, category: { $ne: null } }),
  );
});
test("contributors cannot approve, reject, or unpublish; submitted content is locked", () => {
  for (const action of ["approve", "reject", "unpublish", "save"])
    assert.throws(() => content.transition("pending", action, false, true));
  assert.equal(
    content.transition("pending", "approve", true, false),
    "published",
  );
  assert.equal(content.transition("published", "revise", false, true), "draft");
});
test("email verification creates accounts, stores hashed sessions, and denies replay", async () => {
  const h = harness();
  const credentials = await h.signIn();
  assert.equal((await h.auth.currentUser()).admin, false);
  const cookie = h.cookies.get(h.auth.SESSION_COOKIE);
  assert.equal(cookie.options.httpOnly, true);
  assert.equal(cookie.options.secure, true);
  assert.equal(cookie.options.sameSite, "lax");
  assert.notEqual(h.models.EditorialSession.rows[0]._id, cookie.value);
  assert.equal(
    (await h.route.POST(request({ action: "verify", ...credentials }))).status,
    400,
  );
  await h.route.POST(request({ action: "logout" }));
  assert.equal(await h.auth.currentUser(), null);
  assert.equal(h.models.EditorialSession.rows.length, 0);
});
test("admin role requires verified allowlisted email and can be revoked during a session", async () => {
  const h = harness();
  await h.signIn("admin@example.com");
  assert.equal((await h.auth.currentUser()).admin, true);
  h.env.ARTICLE_ADMIN_EMAILS = "";
  assert.equal((await h.auth.currentUser()).admin, false);
});
test("five incorrect codes lock the challenge; expired codes and sessions are denied", async () => {
  const h = harness();
  const sent = await h.route.POST(
    request({ action: "request", email: "test@example.com", name: "Test" }),
  );
  const code = h.messages[0].text.match(/code is (\d{6})/)[1];
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++)
    assert.equal(
      (
        await h.route.POST(
          request({
            action: "verify",
            challenge: sent.body.challenge,
            code: wrong,
          }),
        )
      ).status,
      400,
    );
  assert.equal(
    (
      await h.route.POST(
        request({ action: "verify", challenge: sent.body.challenge, code }),
      )
    ).status,
    400,
  );
  const expired = harness();
  const sent2 = await expired.route.POST(
    request({ action: "request", email: "test@example.com", name: "Test" }),
  );
  expired.models.EditorialChallenge.rows[0].expiresAt = new Date(0);
  assert.equal(
    (
      await expired.route.POST(
        request({
          action: "verify",
          challenge: sent2.body.challenge,
          code: "000000",
        }),
      )
    ).status,
    400,
  );
  await h.signIn("other@example.com");
  h.models.EditorialSession.rows[0].expiresAt = new Date(0);
  assert.equal(await h.auth.currentUser(), null);
});
test("login rate limits, missing origin, cross-site writes, and oversized bodies are rejected", async () => {
  const h = harness();
  const input = { action: "request", email: "test@example.com", name: "Test" };
  assert.equal(
    (await h.route.POST(request(input, "https://attacker.example"))).status,
    403,
  );
  assert.equal((await h.route.POST(request(input, ""))).status, 403);
  assert.equal((await h.route.POST(request(input))).status, 200);
  assert.equal((await h.route.POST(request(input))).status, 429);
  assert.equal(
    (await h.route.POST(request({ payload: "x".repeat(100001) }))).status,
    413,
  );
  assert.equal(h.messages.length, 1);
});
test("anonymous users and contributors cannot read the admin queue or modify another author's draft", async () => {
  const h = harness();
  assert.equal(
    (await h.articles.POST(request({ content: valid }))).status,
    401,
  );
  await h.signIn();
  assert.equal(
    (
      await h.articles.GET(
        new Request("https://solutioneers.in/api/editor/articles?scope=review"),
      )
    ).status,
    403,
  );
  const other = await h.models.EditorialArticle.create({
    ownerId: "someone-else",
    content: valid,
  });
  assert.equal(
    (
      await h.articles.PATCH(
        request({ id: other._id, version: 0, action: "save", content: valid }),
      )
    ).status,
    404,
  );
  assert.equal(
    (await h.articles.POST(request({ action: "import" }))).status,
    403,
  );
});
test("draft -> submission -> admin approval; revision keeps only the old approved snapshot public", async () => {
  const h = harness();
  await h.signIn();
  const created = await h.articles.POST(
    request({
      content: valid,
      status: "published",
      ownerId: "attacker",
      author: "Fake",
    }),
  );
  assert.equal(created.status, 201);
  const row = h.models.EditorialArticle.rows[0];
  // Mimic the Mongoose subdocument conversion used by the publication boundary.
  const subdoc = (data) => ({
    ...data,
    toObject() {
      return data;
    },
  });
  assert.equal(row.status, "draft");
  assert.equal(row.author, "Test Writer");
  row.updatedAt = new Date();
  row.published = null;
  assert.equal((await h.publicArticles.getArticles()).length, 1);
  const patch = (action, version, extra = {}) =>
    h.articles.PATCH(
      request({
        id: created.body.id,
        action,
        version,
        content: valid,
        ...extra,
      }),
    );
  assert.equal((await patch("submit", 0)).status, 200);
  assert.equal((await patch("approve", 1)).status, 403);
  assert.equal((await patch("save", 1)).status, 400);
  assert.equal((await h.publicArticles.getArticles()).length, 1);
  row.content = subdoc(valid);
  await h.signIn("admin@example.com");
  assert.equal((await patch("approve", 1)).status, 200);
  row.published = subdoc(row.published);
  assert.equal((await h.publicArticles.getArticles()).length, 2);
  assert.equal((await patch("revise", 2)).status, 200);
  assert.equal(
    (
      await patch("save", 3, {
        content: { ...valid, title: "Private revised title" },
      })
    ).status,
    200,
  );
  assert.equal(
    (await h.publicArticles.getArticle(row.slug)).title,
    valid.title,
  );
  assert.equal((await patch("save", 3)).status, 409);
  assert.equal((await patch("unpublish", 4)).status, 200);
  assert.equal(await h.publicArticles.getArticle(row.slug), undefined);
});
test("unpublished imported starter never falls back to its original public file", async () => {
  const h = harness();
  await h.models.EditorialArticle.create({ slug: "starter", published: null });
  assert.equal((await h.publicArticles.getArticles()).length, 0);
});
