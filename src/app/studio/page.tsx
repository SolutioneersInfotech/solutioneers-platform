import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ArticleStudio from "@/components/ArticleStudio";

export const metadata: Metadata = {
  title: "Article studio | Solutioneers",
  robots: { index: false, follow: false },
};
export default function StudioPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell">
        <ArticleStudio />
      </main>
      <SubpageFooter />
    </>
  );
}
