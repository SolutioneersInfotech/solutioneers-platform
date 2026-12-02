import "server-only";
import { cache } from "react";
import entries from "@/content/articles.json";
import { connectDB } from "@/lib/db";
import { EditorialArticle } from "@/lib/models/Editorial";
import type { PublicArticle } from "@/lib/editor-content";

export const getArticles = cache(async (): Promise<PublicArticle[]> => {
  const articles = new Map<string, PublicArticle>(
    entries
      .filter((entry) => entry.published)
      .map((entry) => [entry.slug, entry]),
  );
  if (process.env.MONGODB_URI) {
    await connectDB();
    // Imported starter records suppress the file fallback, including when unpublished.
    const records = await EditorialArticle.find({
      $or: [
        { published: { $ne: null } },
        { slug: { $in: entries.map((e) => e.slug) } },
      ],
    }).select("slug author published publishedAt modifiedAt");
    for (const record of records) {
      articles.delete(record.slug);
      if (record.published)
        articles.set(record.slug, {
          ...record.published.toObject(),
          slug: record.slug,
          author: record.author,
          publishedAt: record.publishedAt.toISOString(),
          modifiedAt: record.modifiedAt?.toISOString(),
        });
    }
  }
  return [...articles.values()].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
});
export async function getArticle(slug: string) {
  return (await getArticles()).find((article) => article.slug === slug);
}
export function readingTime(article: Pick<PublicArticle, "sections">) {
  return Math.max(
    1,
    Math.ceil(
      article.sections
        .flatMap((section) => section.paragraphs)
        .join(" ")
        .split(/\s+/).length / 200,
    ),
  );
}
