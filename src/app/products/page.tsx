import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ScrollEffects from "@/components/ScrollEffects";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products | Solutioneers",
  description:
    "Explore the Solutioneers product ecosystem: DocAstra, QRAstra, Bizwapp, TradeAstra, TeleAI, and Solutioneers MarketPlace.",
  alternates: { canonical: "https://solutioneers.in/products" },
  openGraph: {
    title: "Products | Solutioneers",
    description:
      "Explore the Solutioneers product ecosystem, including DocAstra, QRAstra, Bizwapp, TradeAstra, TeleAI, and Solutioneers MarketPlace.",
    url: "https://solutioneers.in/products",
    type: "website",
  },
};

export default function ProductsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell editorial-index">
        <header className="editorial-heading">
          <p className="eyebrow">BUILT BY SOLUTIONEERS</p>
          <h1>
            Our thinking.
            <br />
            <em>In product form.</em>
          </h1>
          <p>
            Explore the full Solutioneers product ecosystem—focused software
            built to solve real operational and everyday workflows.
          </p>
        </header>

        <section
          aria-label="Full product catalogue"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "18px",
            marginBottom: "3rem",
          }}
        >
          {products.map((p) => {
            const enquireHref = `/#contact`;
            return (
              <article
                key={p.name}
                style={{
                  border: "1px solid rgba(186, 237, 132, 0.2)",
                  borderRadius: "10px",
                  padding: "20px",
                  background: "linear-gradient(160deg, #1a211d 0%, #131815 100%)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "14px",
                  minHeight: "200px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: "38px",
                      height: "38px",
                      borderRadius: "8px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      background: "rgba(186, 237, 132, 0.12)",
                      color: "#baed84",
                      border: "1px solid rgba(186, 237, 132, 0.28)",
                      flexShrink: 0,
                      padding: "6px",
                      overflow: "hidden",
                    }}
                  >
                    {p.logo ? (
                      <Image
                        src={p.logo}
                        alt=""
                        width={26}
                        height={26}
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                      />
                    ) : (
                      p.initial
                    )}
                  </span>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "1.125rem", color: "#f2f7f0" }}>
                      {p.name}
                    </h2>
                    {p.launched ? (
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "#baed84",
                          fontWeight: 500,
                        }}
                      >
                        Live Product
                      </span>
                    ) : null}
                  </div>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: "0.9rem",
                    lineHeight: 1.55,
                    color: "rgba(232, 240, 230, 0.8)",
                  }}
                >
                  {p.description}
                </p>

                <div>
                  {p.url ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        color: "#baed84",
                        textDecoration: "none",
                      }}
                    >
                      Visit product <LuArrowUpRight aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={enquireHref}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        color: "#baed84",
                        textDecoration: "none",
                      }}
                    >
                      Enquire <LuArrowUpRight aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>
      <SubpageFooter />
      <ScrollEffects />
    </>
  );
}
