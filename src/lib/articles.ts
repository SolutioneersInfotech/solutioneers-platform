import "server-only";
import entries from "@/content/articles.json";
export const articles = entries
  .filter((entry) => entry.published)
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
export function readingTime(article: (typeof articles)[number]) {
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
