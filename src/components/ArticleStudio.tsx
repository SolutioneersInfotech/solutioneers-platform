"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type {
  ArticleContent,
  EditorArticle,
  EditorUser,
} from "@/lib/editor-content";
import styles from "./ArticleStudio.module.scss";

type Draft = Omit<ArticleContent, "sections"> & {
  sections: { heading: string; text: string }[];
};
const emptyDraft = (): Draft => ({
  title: "",
  description: "",
  category: "",
  sections: [{ heading: "", text: "" }],
});
const toDraft = (content: ArticleContent): Draft => ({
  ...content,
  sections: content.sections.map((s) => ({
    heading: s.heading,
    text: s.paragraphs.join("\n\n"),
  })),
});
const toContent = (draft: Draft): ArticleContent => ({
  ...draft,
  sections: draft.sections.map((s) => ({
    heading: s.heading,
    paragraphs: s.text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
  })),
});
const labels: Record<string, string> = {
  draft: "Draft",
  pending: "Awaiting review",
  changes_requested: "Changes requested",
  published: "Published",
};

async function api(path: string, method = "GET", body?: unknown) {
  const response = await fetch(`/api/editor/${path}`, {
    method,
    cache: "no-store",
    ...(body
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      result.error || "The request couldn’t be completed. Please try again.",
    );
  return result;
}

export default function ArticleStudio({
  adminOnly = false,
}: {
  adminOnly?: boolean;
}) {
  const [user, setUser] = useState<EditorUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [scope, setScope] = useState(adminOnly ? "review" : "mine");
  const [status, setStatus] = useState(adminOnly ? "pending" : "");
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [articles, setArticles] = useState<EditorArticle[]>([]);
  const [loadedListKey, setLoadedListKey] = useState("");
  const listKey = `${user?.id}:${scope}:${status}:${page}`;
  const articlesLoading = loading || loadedListKey !== listKey;
  const [selected, setSelected] = useState<EditorArticle | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");

  const loadUser = useCallback(async () => {
    try {
      const data = await api("auth");
      setUser(data.user);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    let cancelled = false;
    api("auth")
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const loadArticles = useCallback(async () => {
    const result = await api(
      `articles?scope=${scope}&status=${status}&page=${page}`,
    );
    setArticles(result.articles);
    setMore(result.more);
    setLoadedListKey(listKey);
    return result.articles as EditorArticle[];
  }, [scope, status, page, listKey]);
  useEffect(() => {
    if (!user || (adminOnly && !user.admin)) return;
    let cancelled = false;
    api(`articles?scope=${scope}&status=${status}&page=${page}`)
      .then((result) => {
        if (!cancelled) {
          setArticles(result.articles);
          setMore(result.more);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message);
          setArticles([]);
          setMore(false);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadedListKey(listKey);
      });
    return () => {
      cancelled = true;
    };
  }, [user, adminOnly, scope, status, page, listKey]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function mayLeave() {
    return (
      !dirty || window.confirm("Discard the unsaved changes to this article?")
    );
  }
  function open(article: EditorArticle | null) {
    if (!mayLeave()) return;
    setSelected(article);
    setDraft(article ? toDraft(article.content) : emptyDraft());
    setEditing(true);
    setDirty(false);
    setPreview(
      Boolean(article && ["pending", "published"].includes(article.status)),
    );
    setFeedback("");
    setError("");
    setNotice("");
  }
  function change(patch: Partial<Draft>) {
    setDraft((previous) => ({ ...previous, ...patch }));
    setDirty(true);
    setNotice("");
  }
  function changeSection(
    index: number,
    patch: Partial<Draft["sections"][number]>,
  ) {
    change({
      sections: draft.sections.map((s, i) =>
        i === index ? { ...s, ...patch } : s,
      ),
    });
  }
  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (!challenge) {
        const data = await api("auth", "POST", {
          action: "request",
          name,
          email,
        });
        setChallenge(data.challenge);
        setNotice("Your code is on its way. Check your inbox and spam folder.");
      } else {
        await api("auth", "POST", { action: "verify", challenge, code });
        setChallenge("");
        setCode("");
        setNotice("");
        await loadUser();
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    if (!mayLeave()) return;
    setBusy(true);
    setError("");
    try {
      await api("auth", "POST", { action: "logout" });
      setUser(null);
      setArticles([]);
      setEditing(false);
      setSelected(null);
      setDirty(false);
      setNotice("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function action(kind: string) {
    if (
      (kind === "delete" || kind === "unpublish") &&
      !window.confirm(
        kind === "delete"
          ? "Permanently delete this draft?"
          : "Remove this article from the public website?",
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let current = selected;
      if (!current) {
        const created = await api("articles", "POST", {
          content: toContent(draft),
        });
        current = { id: created.id, version: 0 } as EditorArticle;
        // Retain the id if submission validation fails, avoiding duplicate drafts on retry.
        setSelected({
          ...current,
          content: toContent(draft),
          status: "draft",
          slug: "",
          author: user!.name,
          feedback: "",
          live: false,
          canDelete: true,
          updatedAt: new Date().toISOString(),
        });
        if (kind === "save") {
          setDirty(false);
          setEditing(false);
          await loadArticles();
          setNotice("Draft saved. You can return to it anytime.");
          return;
        }
      }
      await api("articles", "PATCH", {
        id: current.id,
        version: current.version,
        action: kind,
        content: toContent(draft),
        feedback,
      });
      setDirty(false);
      setEditing(false);
      setSelected(null);
      setNotice(
        (
          {
            save: "Draft saved.",
            submit:
              "Submitted for review. It will appear publicly after an administrator approves it.",
            approve: "Article approved and published.",
            reject: "Returned to the author with your feedback.",
            unpublish: "Article unpublished.",
            revise:
              "Revision started. The approved version stays live until the revision is approved.",
            withdraw: "Submission withdrawn. You can edit it again.",
            delete: "Draft deleted.",
          } as Record<string, string>
        )[kind],
      );
      await loadArticles();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function importArticles() {
    setBusy(true);
    setError("");
    try {
      await api("articles", "POST", { action: "import" });
      await loadArticles();
      setNotice(
        "Existing website articles are now available under All statuses. Importing again will not overwrite edits.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const editable =
    !selected || ["draft", "changes_requested"].includes(selected.status);
  const alerts = (
    <div aria-live="polite">
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
    </div>
  );
  if (!user)
    return (
      <div className={styles.studio}>
        <div className={styles.loginGrid}>
          <div className={styles.intro}>
            <p className="eyebrow">SOLUTIONEERS / ARTICLE STUDIO</p>
            <h1>
              Good ideas
              <br />
              <em>deserve a voice.</em>
            </h1>
            <p>
              Share what you know about technology, business, and building what
              comes next.
            </p>
            <ol>
              <li>Sign in securely with your email.</li>
              <li>Write, preview, and submit your article.</li>
              <li>Our team reviews it before publication.</li>
            </ol>
            <Link href="/articles" className="text-link">
              Explore published articles ↗
            </Link>
          </div>
          <section className={styles.panel} aria-labelledby="login-title">
            <span className={styles.symbol} aria-hidden="true">
              ✳
            </span>
            <h2 id="login-title">
              {adminOnly ? "Admin sign in" : "Your next article starts here."}
            </h2>
            <p>
              {adminOnly
                ? "Use your authorised administrator email address."
                : "New here? Your first verified sign-in creates your contributor account."}
            </p>
            {loading ? (
              <p role="status">Checking your session…</p>
            ) : (
              <form onSubmit={login}>
                <fieldset disabled={busy}>
                  {!challenge ? (
                    <>
                      <label>
                        Your name
                        <input
                          name="name"
                          autoComplete="name"
                          required
                          minLength={2}
                          maxLength={80}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </label>
                      <label>
                        Email address
                        <input
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          maxLength={254}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <p>
                        Enter the code sent to <strong>{email}</strong>. It
                        expires in 10 minutes.
                      </p>
                      <label>
                        Six-digit code
                        <input
                          name="code"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          required
                          value={code}
                          onChange={(e) =>
                            setCode(e.target.value.replace(/\D/g, ""))
                          }
                          autoFocus
                        />
                      </label>
                    </>
                  )}
                  <button className={styles.primary} type="submit">
                    {busy
                      ? "Please wait…"
                      : challenge
                        ? "Verify & sign in"
                        : "Email me a sign-in code"}
                    <span aria-hidden="true">↗</span>
                  </button>
                  {challenge && (
                    <button
                      className={styles.secondary}
                      type="button"
                      onClick={() => {
                        setChallenge("");
                        setCode("");
                        setError("");
                        setNotice("");
                      }}
                    >
                      Use another email or request a new code
                    </button>
                  )}
                </fieldset>
              </form>
            )}
            {alerts}
            <p className={styles.small}>
              No password to remember. We use your email for account access and
              your name as your article byline.
            </p>
          </section>
        </div>
      </div>
    );

  return (
    <div className={styles.studio}>
      <header className={styles.heading}>
        <div>
          <p className="eyebrow">
            {user.admin ? "EDITORIAL WORKSPACE" : "YOUR IDEAS. YOUR VOICE."}
          </p>
          <h1>{adminOnly ? "Review & publish." : "Article studio."}</h1>
          <p>
            Signed in as {user.name}{" "}
            <span className={styles.email}>({user.email})</span>
          </p>
        </div>
        <button className={styles.secondary} disabled={busy} onClick={logout}>
          Sign out
        </button>
      </header>
      {alerts}
      {adminOnly && !user.admin ? (
        <section className={styles.panel}>
          <h2>Administrator access required</h2>
          <p>
            You’re signed in as a contributor. You can write and submit articles
            from your studio.
          </p>
          <Link className={styles.primary} href="/studio">
            Open my studio ↗
          </Link>
        </section>
      ) : (
        <>
          {!editing ? (
            <>
              <div className={styles.toolbar}>
                <div className={styles.tabs} aria-label="Article views">
                  <button
                    aria-pressed={scope === "mine"}
                    onClick={() => {
                      setScope("mine");
                      setPage(0);
                      setStatus("");
                    }}
                  >
                    My articles
                  </button>
                  {user.admin && (
                    <button
                      aria-pressed={scope === "review"}
                      onClick={() => {
                        setScope("review");
                        setPage(0);
                        setStatus("pending");
                      }}
                    >
                      Review & manage
                    </button>
                  )}
                </div>
                <button
                  className={styles.primary}
                  disabled={busy}
                  onClick={() => open(null)}
                >
                  New article <span aria-hidden="true">+</span>
                </button>
              </div>
              <div className={styles.filters}>
                <label>
                  Show
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setPage(0);
                    }}
                  >
                    <option value="">All statuses</option>
                    <option value="draft">Drafts</option>
                    <option value="pending">Awaiting review</option>
                    <option value="changes_requested">Changes requested</option>
                    <option value="published">Published</option>
                  </select>
                </label>
                <button
                  className={styles.secondary}
                  disabled={busy || articlesLoading}
                  onClick={() => {
                    setError("");
                    void loadArticles().catch((e) => setError(e.message));
                  }}
                >
                  Refresh list
                </button>
                {user.admin && scope === "review" && (
                  <button
                    className={styles.secondary}
                    disabled={busy}
                    onClick={importArticles}
                  >
                    Import existing website articles
                  </button>
                )}
              </div>
              {articlesLoading ? (
                <p role="status">Loading articles…</p>
              ) : !articles.length ? (
                <div className={styles.empty}>
                  <span aria-hidden="true">✳</span>
                  <h2>
                    {status === "pending"
                      ? "The review queue is clear."
                      : "A fresh page. A new possibility."}
                  </h2>
                  <p>
                    {status === "pending"
                      ? "New submissions will appear here for review."
                      : "Start an article, or change the filter to find your existing work."}
                  </p>
                </div>
              ) : (
                <div className={styles.list}>
                  {articles.map((article) => (
                    <button
                      key={article.id}
                      className={styles.card}
                      onClick={() => open(article)}
                    >
                      <div className={styles.cardMeta}>
                        <span
                          className={styles.badge}
                          data-status={article.status}
                        >
                          {labels[article.status]}
                        </span>
                        {article.live && article.status !== "published" && (
                          <span>Previous version is live</span>
                        )}
                      </div>
                      <h2>{article.content.title}</h2>
                      <p>
                        {article.content.description ||
                          "Add a summary to introduce your idea."}
                      </p>
                      <div className={styles.cardMeta}>
                        <span>
                          By {article.author} ·{" "}
                          {new Date(article.updatedAt).toLocaleDateString(
                            "en-IN",
                          )}
                        </span>
                        <span className={styles.lime}>Open article ↗</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <nav
                className={styles.pagination}
                aria-label="Article list pages"
              >
                <button
                  className={styles.secondary}
                  disabled={!page || articlesLoading}
                  onClick={() => setPage(page - 1)}
                >
                  ← Previous
                </button>
                <span>Page {page + 1}</span>
                <button
                  className={styles.secondary}
                  disabled={!more || articlesLoading}
                  onClick={() => setPage(page + 1)}
                >
                  Next →
                </button>
              </nav>
            </>
          ) : (
            <>
              <div className={styles.toolbar}>
                <button
                  className={styles.secondary}
                  disabled={busy}
                  onClick={() => {
                    if (mayLeave()) {
                      setEditing(false);
                      setDirty(false);
                      setError("");
                    }
                  }}
                >
                  ← Back to articles
                </button>
                <div className={styles.tabs}>
                  <button
                    aria-pressed={!preview}
                    onClick={() => setPreview(false)}
                  >
                    Editor
                  </button>
                  <button
                    aria-pressed={preview}
                    onClick={() => setPreview(true)}
                  >
                    Preview
                  </button>
                </div>
              </div>
              <div className={styles.editorGrid}>
                <section
                  className={styles.panel}
                  aria-label={preview ? "Article preview" : "Article editor"}
                >
                  {preview ? (
                    <article className={styles.preview}>
                      <p className="eyebrow">{draft.category || "CATEGORY"}</p>
                      <h2>{draft.title || "Your article title"}</h2>
                      <p className={styles.summary}>
                        {draft.description ||
                          "Your short introduction goes here."}
                      </p>
                      <p className={styles.small}>
                        By {selected?.author || user.name} · Preview
                      </p>
                      {draft.sections.map((s, i) => (
                        <section key={i}>
                          <h3>{s.heading || "Section heading"}</h3>
                          {s.text.split(/\n\s*\n/).map((p, j) => (
                            <p key={j}>{p}</p>
                          ))}
                        </section>
                      ))}
                    </article>
                  ) : (
                    <fieldset disabled={busy || !editable}>
                      <label>
                        Article title
                        <input
                          value={draft.title}
                          maxLength={160}
                          onChange={(e) => change({ title: e.target.value })}
                          placeholder="What do you want to share?"
                        />
                      </label>
                      <label>
                        Summary
                        <textarea
                          value={draft.description}
                          maxLength={320}
                          rows={3}
                          onChange={(e) =>
                            change({ description: e.target.value })
                          }
                          placeholder="A clear introduction for readers and search engines (30–320 characters)."
                        />
                      </label>
                      <label>
                        Category
                        <input
                          list="article-categories"
                          value={draft.category}
                          maxLength={60}
                          onChange={(e) => change({ category: e.target.value })}
                          placeholder="e.g. AI & automation"
                        />
                        <datalist id="article-categories">
                          <option>AI & automation</option>
                          <option>Business growth</option>
                          <option>Digital transformation</option>
                          <option>Web & design</option>
                          <option>Business software</option>
                        </datalist>
                      </label>
                      {draft.sections.map((s, index) => (
                        <section className={styles.sectionEditor} key={index}>
                          <div className={styles.sectionHeading}>
                            <h3>Section {index + 1}</h3>
                            {draft.sections.length > 1 && (
                              <button
                                type="button"
                                className={styles.secondary}
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      "Remove this section and its text?",
                                    )
                                  )
                                    change({
                                      sections: draft.sections.filter(
                                        (_, i) => i !== index,
                                      ),
                                    });
                                }}
                              >
                                Remove section
                              </button>
                            )}
                          </div>
                          <label>
                            Heading
                            <input
                              value={s.heading}
                              maxLength={200}
                              onChange={(e) =>
                                changeSection(index, {
                                  heading: e.target.value,
                                })
                              }
                            />
                          </label>
                          <label>
                            Content
                            <textarea
                              rows={9}
                              value={s.text}
                              onChange={(e) =>
                                changeSection(index, { text: e.target.value })
                              }
                              placeholder="Write your section here. Leave a blank line between paragraphs."
                            />
                          </label>
                        </section>
                      ))}
                      <button
                        type="button"
                        className={styles.secondary}
                        disabled={draft.sections.length >= 30}
                        onClick={() =>
                          change({
                            sections: [
                              ...draft.sections,
                              { heading: "", text: "" },
                            ],
                          })
                        }
                      >
                        + Add section
                      </button>
                    </fieldset>
                  )}
                </section>
                <aside className={`${styles.panel} ${styles.sidebar}`}>
                  <p className="eyebrow">PUBLICATION</p>
                  <h2>{selected ? labels[selected.status] : "New draft"}</h2>
                  <p>
                    {selected?.live
                      ? "The approved version is live. Changes only appear after a new approval."
                      : "This article is private until an administrator approves it."}
                  </p>
                  {selected?.feedback && (
                    <div className={styles.feedback}>
                      <h3>Reviewer feedback</h3>
                      <p>{selected.feedback}</p>
                    </div>
                  )}
                  <div className={styles.actions}>
                    {editable && (
                      <>
                        <button
                          className={styles.primary}
                          disabled={busy || !draft.title.trim()}
                          onClick={() => action("submit")}
                        >
                          {busy ? "Working…" : "Submit for review ↗"}
                        </button>
                        <button
                          className={styles.secondary}
                          disabled={busy || !draft.title.trim()}
                          onClick={() => action("save")}
                        >
                          Save draft
                        </button>
                      </>
                    )}
                    {selected?.status === "pending" && (
                      <button
                        className={styles.secondary}
                        disabled={busy}
                        onClick={() => action("withdraw")}
                      >
                        Withdraw to edit
                      </button>
                    )}
                    {selected?.status === "published" && (
                      <button
                        className={styles.primary}
                        disabled={busy}
                        onClick={() => action("revise")}
                      >
                        Start a revision
                      </button>
                    )}
                    {user.admin && selected?.status === "pending" && (
                      <div className={styles.review}>
                        <h3>Admin review</h3>
                        <button
                          className={styles.primary}
                          disabled={busy}
                          onClick={() => action("approve")}
                        >
                          Approve & publish
                        </button>
                        <label>
                          Feedback for the author
                          <textarea
                            rows={4}
                            value={feedback}
                            maxLength={2000}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Explain what should change before publication."
                          />
                        </label>
                        <button
                          className={styles.secondary}
                          disabled={busy || feedback.trim().length < 5}
                          onClick={() => action("reject")}
                        >
                          Request changes / reject
                        </button>
                      </div>
                    )}
                    {selected?.live && (
                      <Link
                        href={`/articles/${selected.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.secondary}
                      >
                        View published article ↗
                      </Link>
                    )}
                    {user.admin && selected?.live && (
                      <button
                        className={styles.danger}
                        disabled={busy}
                        onClick={() => action("unpublish")}
                      >
                        Unpublish article
                      </button>
                    )}
                    {selected &&
                      selected.canDelete &&
                      !selected.live &&
                      editable && (
                        <button
                          className={styles.danger}
                          disabled={busy}
                          onClick={() => action("delete")}
                        >
                          Delete draft
                        </button>
                      )}
                  </div>
                  <p className={styles.small}>
                    {dirty
                      ? "You have unsaved changes. Save before leaving."
                      : "Drafts are saved when you click Save draft or Submit for review."}
                  </p>
                  <p className={styles.small}>
                    Use original, helpful content. Avoid confidential
                    information. Headings and paragraphs are supported; HTML is
                    displayed as text.
                  </p>
                </aside>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
