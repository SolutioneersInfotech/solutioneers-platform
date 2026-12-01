import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import ArticleCards from "@/components/ArticleCards";
import SubpageFooter from "@/components/SubpageFooter";
import ScrollEffects from "@/components/ScrollEffects";
export const metadata: Metadata = {
  title: "Articles & insights | Solutioneers",
  description:
    "Practical ideas on AI, automation, business software, and digital growth from Solutioneers.",
  alternates: { canonical: "/articles" },
  openGraph: {
    title: "Articles & insights | Solutioneers",
    description: "Practical ideas for your next stage of growth.",
    url: "/articles",
    type: "website",
  },
};
export default function ArticlesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell editorial-index">
        <header className="editorial-heading">
          <p className="eyebrow">IDEAS YOU CAN PUT TO WORK</p>
          <h1>
            Fresh thinking.
            <br />
            <em>Practical progress.</em>
          </h1>
          <p>
            Explore AI, automation, and digital growth — one useful idea at a
            time.
          </p>
        </header>
        <ArticleCards />
      </main>
      <SubpageFooter />
      <ScrollEffects />
    </>
  );
}
