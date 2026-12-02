export type ArticleContent = {
  title: string;
  description: string;
  category: string;
  sections: { heading: string; paragraphs: string[] }[];
};
export type PublicArticle = ArticleContent & {
  slug: string;
  author: string;
  publishedAt: string;
  modifiedAt?: string;
};
export type ArticleStatus =
  "draft" | "pending" | "changes_requested" | "published";
export type EditorArticle = {
  id: string;
  slug: string;
  author: string;
  content: ArticleContent;
  status: ArticleStatus;
  feedback: string;
  version: number;
  live: boolean;
  canDelete: boolean;
  updatedAt: string;
};
export type EditorUser = {
  id: string;
  name: string;
  email: string;
  admin: boolean;
};

export function validateContent(
  input: unknown,
  submission = false,
): ArticleContent {
  if (!input || typeof input !== "object")
    throw new Error("Article content is required.");
  const value = input as Record<string, unknown>;
  const field = (text: unknown, label: string, max: number, min = 0) => {
    if (
      typeof text !== "string" ||
      text.trim().length < min ||
      text.length > max
    )
      throw new Error(`${label} must contain ${min}–${max} characters.`);
    return text.trim();
  };
  const title = field(value.title, "Title", 160, submission ? 8 : 1);
  const description = field(
    value.description,
    "Summary",
    320,
    submission ? 30 : 0,
  );
  const category = field(value.category, "Category", 60, submission ? 2 : 0);
  if (
    !Array.isArray(value.sections) ||
    value.sections.length < 1 ||
    value.sections.length > 30
  )
    throw new Error("Add between 1 and 30 sections.");
  const sections = value.sections.map((section) => {
    if (
      !section ||
      typeof section !== "object" ||
      !Array.isArray(section.paragraphs) ||
      section.paragraphs.length > 100
    )
      throw new Error("Each section needs a heading and paragraphs.");
    const heading = field(
      section.heading,
      "Section heading",
      200,
      submission ? 1 : 0,
    );
    const paragraphs = section.paragraphs
      .map((p: unknown) => field(p, "Paragraph", 8000))
      .filter(Boolean);
    if (submission && !paragraphs.length)
      throw new Error("Each section needs at least one paragraph.");
    return { heading, paragraphs };
  });
  if (sections.flatMap((s) => s.paragraphs).join(" ").length > 60000)
    throw new Error("Keep the article below 60,000 characters.");
  return { title, description, category, sections };
}

// A published snapshot stays live while a revision goes through review.
export function transition(
  status: ArticleStatus,
  action: string,
  admin: boolean,
  live: boolean,
) {
  if (action === "save" || action === "submit") {
    if (status !== "draft" && status !== "changes_requested")
      throw new Error(
        "Start a revision or withdraw the submission before editing.",
      );
    return action === "submit" ? "pending" : "draft";
  }
  if (action === "withdraw" && status === "pending") return "draft";
  if (action === "revise" && status === "published") return "draft";
  if (admin && action === "approve" && status === "pending") return "published";
  if (admin && action === "reject" && status === "pending")
    return "changes_requested";
  if (admin && action === "unpublish" && live) return "draft";
  throw new Error("This action is not available for this article.");
}
