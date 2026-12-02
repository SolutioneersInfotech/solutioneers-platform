import Link from "next/link";
import { getArticles, readingTime } from "@/lib/articles";
import { LuArrowUpRight } from "react-icons/lu";
export default async function ArticleCards({ limit }: { limit?: number }) {
  let articles;
  try {
    articles = await getArticles();
  } catch {
    // Keep the marketing site usable without re-exposing any unpublished fallback.
    return (
      <p role="status">
        Articles are temporarily unavailable. Please check back shortly.
      </p>
    );
  }
  return (
    <div className="article-grid">
      {articles.slice(0, limit).map((article, index) => (
        <Link
          className="article-card"
          href={`/articles/${article.slug}`}
          key={article.slug}
        >
          <div className={`article-cover tone-${index % 3}`} aria-hidden="true">
            <span>FIELD NOTES / 0{index + 1}</span>
            <span className="article-glyph">✳</span>
          </div>
          <div className="article-card-copy">
            <p className="eyebrow">
              {article.category} · {readingTime(article)} MIN READ
            </p>
            <h3>{article.title}</h3>
            <p>{article.description}</p>
            <span className="article-read">
              Read article <LuArrowUpRight />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
