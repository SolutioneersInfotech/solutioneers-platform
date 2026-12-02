import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import seeds from "@/content/articles.json";
import { EditorialArticle } from "@/lib/models/Editorial";
import {
  editorFailure,
  EditorError,
  editorResponse,
  rateLimit,
  readBody,
  requireUser,
} from "@/lib/editor-auth";
import {
  transition,
  validateContent,
  type ArticleStatus,
} from "@/lib/editor-content";

export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const params = new URL(request.url).searchParams;
    const page = Math.floor(
      Math.max(0, Math.min(10000, Number(params.get("page")) || 0)),
    );
    const review = params.get("scope") === "review";
    if (review && !user.admin)
      throw new EditorError("Administrator access is required.", 403);
    const filter: Record<string, unknown> = review ? {} : { ownerId: user.id };
    const status = params.get("status");
    if (
      status &&
      ["draft", "pending", "changes_requested", "published"].includes(status)
    )
      filter.status = status;
    const rows = await EditorialArticle.find(filter)
      .sort({ updatedAt: -1, _id: -1 })
      .skip(page * 20)
      .limit(21);
    return editorResponse({
      articles: rows.slice(0, 20).map((a) => ({
        id: String(a._id),
        slug: a.slug,
        author: a.author,
        content: a.content,
        status: a.status,
        feedback: a.feedback,
        version: a.version,
        live: Boolean(a.published),
        canDelete: !seeds.some((seed) => seed.slug === a.slug),
        updatedAt: a.updatedAt.toISOString(),
      })),
      more: rows.length > 20,
    });
  } catch (error) {
    return editorFailure(error);
  }
}
export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    const user = await requireUser();
    await rateLimit(`article-write:${user.id}`, 120, 3600);
    if (body.action === "import") {
      if (!user.admin)
        throw new EditorError("Administrator access is required.", 403);
      await EditorialArticle.bulkWrite(
        seeds.map((seed) => {
          const content = validateContent(seed, true);
          return {
            updateOne: {
              filter: { slug: seed.slug },
              update: {
                $setOnInsert: {
                  slug: seed.slug,
                  ownerId: new Types.ObjectId(user.id),
                  author: seed.author,
                  content,
                  published: content,
                  status: "published",
                  version: 0,
                  feedback: "",
                  publishedAt: new Date(seed.publishedAt),
                  modifiedAt: new Date(seed.publishedAt),
                  reviewedBy: new Types.ObjectId(user.id),
                  reviewedAt: new Date(),
                },
              },
              upsert: true,
            },
          };
        }),
      );
      return editorResponse({ success: true });
    }
    let content;
    try {
      content = validateContent(body.content);
    } catch (error) {
      throw new EditorError((error as Error).message);
    }
    const count = await EditorialArticle.countDocuments({
      ownerId: user.id,
      status: { $ne: "published" },
    });
    if (count >= 30)
      throw new EditorError(
        "You can have up to 30 unpublished articles. Please finish or delete an existing draft first.",
      );
    const prefix =
      content.title
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70) || "article";
    const article = await EditorialArticle.create({
      ownerId: user.id,
      author: user.name,
      content,
      slug: `${prefix}-${randomBytes(5).toString("hex")}`,
    });
    return editorResponse({ id: String(article._id) }, 201);
  } catch (error) {
    return editorFailure(error);
  }
}
export async function PATCH(request: Request) {
  try {
    const body = await readBody(request);
    const user = await requireUser();
    await rateLimit(`article-write:${user.id}`, 120, 3600);
    if (
      typeof body.id !== "string" ||
      !/^[a-f\d]{24}$/i.test(body.id) ||
      !Number.isSafeInteger(body.version)
    )
      throw new EditorError("Invalid article reference.");
    const article = await EditorialArticle.findOne({
      _id: body.id,
      ...(user.admin ? {} : { ownerId: user.id }),
    });
    if (!article) throw new EditorError("Article not found.", 404);
    if (article.version !== body.version)
      throw new EditorError(
        "This article changed in another session. Reload the list before continuing.",
        409,
      );
    const action = typeof body.action === "string" ? body.action : "";
    if (["approve", "reject", "unpublish"].includes(action) && !user.admin)
      throw new EditorError("Administrator access is required.", 403);
    const filter = { _id: article._id, version: body.version };
    if (action === "delete") {
      if (seeds.some((seed) => seed.slug === article.slug))
        throw new EditorError(
          "Existing website articles can be unpublished, but not deleted. This preserves their publication history.",
        );
      if (
        article.published ||
        !["draft", "changes_requested"].includes(article.status)
      )
        throw new EditorError("Only unpublished drafts can be deleted.");
      const result = await EditorialArticle.deleteOne(filter);
      if (!result.deletedCount)
        throw new EditorError(
          "This article changed. Reload before continuing.",
          409,
        );
      return editorResponse({ success: true });
    }
    let status;
    try {
      status = transition(
        article.status as ArticleStatus,
        action,
        user.admin,
        Boolean(article.published),
      );
    } catch (error) {
      throw new EditorError((error as Error).message);
    }
    const update: Record<string, unknown> = { status };
    if (action === "save" || action === "submit") {
      try {
        update.content = validateContent(body.content, action === "submit");
      } catch (error) {
        throw new EditorError((error as Error).message);
      }
      if (action === "submit") update.feedback = "";
    }
    if (action === "approve") {
      try {
        update.published = validateContent(article.content.toObject(), true);
      } catch (error) {
        throw new EditorError((error as Error).message);
      }
      update.publishedAt = article.publishedAt || new Date();
      update.modifiedAt = new Date();
      update.feedback = "";
    }
    if (action === "reject") {
      if (
        typeof body.feedback !== "string" ||
        body.feedback.trim().length < 5 ||
        body.feedback.length > 2000
      )
        throw new EditorError("Give the author feedback (5–2,000 characters).");
      update.feedback = body.feedback.trim();
    }
    if (action === "unpublish") update.published = null;
    if (["approve", "reject", "unpublish"].includes(action)) {
      update.reviewedBy = new Types.ObjectId(user.id);
      update.reviewedAt = new Date();
    }
    const result = await EditorialArticle.updateOne(filter, {
      $set: update,
      $inc: { version: 1 },
    });
    if (!result.modifiedCount)
      throw new EditorError(
        "This article changed. Reload before continuing.",
        409,
      );
    return editorResponse({ success: true });
  } catch (error) {
    return editorFailure(error);
  }
}
