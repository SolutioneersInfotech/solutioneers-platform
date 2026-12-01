import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles, readingTime } from "@/lib/articles";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) return {};
  return {
    title: `${article.title} | Solutioneers`,
    description: article.description,
    alternates: { canonical: `/articles/${slug}` },
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      url: `/articles/${slug}`,
      publishedTime: article.publishedAt,
      authors: [article.author],
    },
  };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    author: {
      "@type": "Organization",
      name: article.author,
      url: "https://solutioneers.in",
    },
    publisher: { "@type": "Organization", name: "Solutioneers" },
    mainEntityOfPage: `https://solutioneers.in/articles/${slug}`,
  };
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell article-page">
        <Link className="back-link" href="/articles">
          ← All articles
        </Link>
        <article>
          <header className="editorial-heading">
            <p className="eyebrow">{article.category}</p>
            <h1>{article.title}</h1>
            <p>{article.description}</p>
            <div className="article-meta">
              <span>By {article.author}</span>
              <time dateTime={article.publishedAt}>
                {new Date(article.publishedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </time>
              <span>{readingTime(article)} min read</span>
            </div>
          </header>
          <div className="article-body">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </section>
            ))}
          </div>
        </article>
        <aside className="article-cta">
          <h2>Put these ideas to work.</h2>
          <p>Let’s explore what makes sense for your business.</p>
          <Link href="/#contact" className="button">
            Start a conversation ↗
          </Link>
        </aside>
      </main>
      <SubpageFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
