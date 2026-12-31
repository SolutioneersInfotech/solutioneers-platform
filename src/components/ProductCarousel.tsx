"use client";
import Link from "next/link";
import { LuArrowUpRight, LuAudioLines } from "react-icons/lu";
import { products, type ProductItem } from "@/lib/products";
import styles from "./ProductCarousel.module.scss";

interface ProductCarouselProps {
  onEnquire?: (product: ProductItem) => void;
}

const midpoint = Math.ceil(products.length / 2);
const secondRowProducts: ProductItem[] = [
  ...products.slice(midpoint),
  ...products.slice(0, midpoint),
];

export default function ProductCarousel({ onEnquire }: ProductCarouselProps) {
  const renderCard = (p: ProductItem, isHidden: boolean, keyPrefix: string) => (
    <article className={styles.card} key={`${keyPrefix}-${p.name}`}>
      <div className={styles.cardHeader}>
        <span className={styles.logoBadge} aria-hidden="true">
          {p.name === "TeleAI" ? <LuAudioLines /> : p.initial}
        </span>
        <div className={styles.titleWrap}>
          <h3 className={styles.title}>{p.name}</h3>
        </div>
      </div>
      <p className={styles.description}>{p.description}</p>
      {p.url ? (
        <a
          className={styles.cta}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isHidden ? -1 : undefined}
        >
          Visit product <LuArrowUpRight aria-hidden="true" />
        </a>
      ) : (
        <Link
          className={styles.cta}
          href="/#contact"
          tabIndex={isHidden ? -1 : undefined}
          onClick={(e) => {
            if (onEnquire) {
              e.preventDefault();
              onEnquire(p);
            }
          }}
        >
          Enquire <LuArrowUpRight aria-hidden="true" />
        </Link>
      )}
    </article>
  );

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-label="Solutioneers product ecosystem"
    >
      <div className={styles.rows}>
        <div className={styles.row}>
          <div className={`${styles.track} ${styles.trackLeft}`}>
            {[0, 1].map((copy) => (
              <div
                className={styles.group}
                key={`row1-${copy}`}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {products.map((p) =>
                  renderCard(p, copy === 1, `r1-${copy}`),
                )}
              </div>
            ))}
          </div>
        </div>

        <div className={styles.row} aria-hidden="true">
          <div className={`${styles.track} ${styles.trackRight}`}>
            {[0, 1].map((copy) => (
              <div className={styles.group} key={`row2-${copy}`}>
                {secondRowProducts.map((p) =>
                  renderCard(p, true, `r2-${copy}`),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.caption}>
        <span>Explore our products. Built for real-world workflows.</span>
        <Link className={styles.viewAll} href="/products">
          View All Products <LuArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
