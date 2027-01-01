import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ScrollEffects from "@/components/ScrollEffects";
import { products } from "@/lib/products";
import styles from "./products.module.scss";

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

        <section aria-label="Full product catalogue" className={styles.grid}>
          {products.map((p) => {
            const enquireHref = `/#contact`;
            return (
              <article key={p.name} className={styles.card}>
                {p.image ? (
                  <span className={styles.cardMedia} aria-hidden="true">
                    <Image
                      src={p.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      style={{
                        objectFit: "cover",
                        objectPosition: p.imagePosition || "top center",
                      }}
                    />
                  </span>
                ) : null}

                <div className={styles.content}>
                  <div className={styles.header}>
                    <span aria-hidden="true" className={styles.logoBadge}>
                      {p.logo ? (
                        <Image
                          src={p.logo}
                          alt=""
                          width={26}
                          height={26}
                          className={styles.logoImg}
                        />
                      ) : (
                        p.initial
                      )}
                    </span>
                    <div>
                      <h2 className={styles.title}>{p.name}</h2>
                      {p.launched ? (
                        <span className={styles.status}>Live Product</span>
                      ) : null}
                    </div>
                  </div>

                  <p className={styles.description}>{p.description}</p>

                  <div className={styles.footer}>
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.cta}
                      >
                        Visit product <LuArrowUpRight aria-hidden="true" />
                      </a>
                    ) : (
                      <Link href={enquireHref} className={styles.cta}>
                        Enquire <LuArrowUpRight aria-hidden="true" />
                      </Link>
                    )}
                  </div>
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
