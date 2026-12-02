import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ArticleStudio from "@/components/ArticleStudio";

export const metadata: Metadata = {
  title: "Article administration | Solutioneers",
  robots: { index: false, follow: false },
};
export default function AdminPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell">
        <ArticleStudio adminOnly />
      </main>
      <SubpageFooter />
    </>
  );
}
