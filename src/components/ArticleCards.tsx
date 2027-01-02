import Image from "next/image";
import Link from "next/link";
import { getArticles, readingTime } from "@/lib/articles";
import { LuArrowUpRight } from "react-icons/lu";
function coverFor(slug: string) {
  if (/ai-agent|machine-learning|artificial-intelligence/.test(slug)) return "agents";
  if (/automat|workflow/.test(slug)) return "automation";
  if (/crm|spreadsheet|analytics/.test(slug)) return "crm";
  if (/website|web-design|ecommerce/.test(slug)) return "website";
  return "business";
}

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
          <div className="article-cover" aria-hidden="true">
            <Image
              src={`/articles/${coverFor(article.slug)}.webp`}
              alt=""
              fill
              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 420px"
            />
            <span>FIELD NOTES / {String(index + 1).padStart(2, "0")}</span>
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
