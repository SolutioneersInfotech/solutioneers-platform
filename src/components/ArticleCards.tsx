import Link from "next/link";
import { articles, readingTime } from "@/lib/articles";
import { LuArrowUpRight } from "react-icons/lu";
export default function ArticleCards({ limit }: { limit?: number }) {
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
