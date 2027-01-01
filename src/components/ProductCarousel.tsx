"use client";
import Image from "next/image";
import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import { products, type ProductItem } from "@/lib/products";
import styles from "./ProductCarousel.module.scss";

interface ProductCarouselProps {
  onEnquire?: (product: ProductItem) => void;
}

const midpoint = Math.ceil(products.length / 2);
const firstRowProducts: ProductItem[] = products.slice(0, midpoint);
const secondRowProducts: ProductItem[] = products.slice(midpoint);

export default function ProductCarousel({ onEnquire }: ProductCarouselProps) {
  const renderCard = (p: ProductItem, isHidden: boolean, keyPrefix: string) => (
    <article className={styles.card} key={`${keyPrefix}-${p.name}`}>
      {p.image ? (
        <span className={styles.cardMedia} aria-hidden="true">
          <Image
            src={p.image}
            alt=""
            fill
            sizes="390px"
            style={{
              objectFit: "cover",
              objectPosition: p.imagePosition || "top center",
            }}
          />
        </span>
      ) : null}
      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <span className={styles.logoBadge} aria-hidden="true">
            {p.logo ? (
              <Image
                src={p.logo}
                alt=""
                width={24}
                height={24}
                className={styles.logoImg}
              />
            ) : (
              p.initial
            )}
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
      </div>
    </article>
  );

  const renderRow = (
    rowProducts: ProductItem[],
    directionClass: string,
    rowKey: string,
  ) => (
    <div className={styles.row}>
      <div className={`${styles.track} ${directionClass}`}>
        {[0, 1].map((half) => (
          <div
            className={styles.group}
            key={`${rowKey}-half-${half}`}
            aria-hidden={half === 1 ? true : undefined}
          >
            {[0, 1].map((rep) => {
              const isHidden = half === 1 || rep === 1;
              return rowProducts.map((p) =>
                renderCard(p, isHidden, `${rowKey}-${half}-${rep}`),
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-label="Solutioneers product ecosystem"
    >
      <div className={styles.rows}>
        {renderRow(firstRowProducts, styles.trackLeft, "r1")}
        {renderRow(secondRowProducts, styles.trackRight, "r2")}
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
