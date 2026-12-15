"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUpRight,
  LuAudioLines,
} from "react-icons/lu";
import { products, type ProductItem } from "@/lib/products";
import styles from "./ProductCarousel.module.scss";

interface ProductCarouselProps {
  onEnquire?: (product: ProductItem) => void;
}

export default function ProductCarousel({ onEnquire }: ProductCarouselProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const interacting = useRef(false);
  const manualUntil = useRef(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const rail = viewport.current;
    if (!rail) return;
    const resize = () => {
      const w = rail.clientWidth;
      const count = w >= 1100 ? 5 : w >= 760 ? 3 : w >= 480 ? 2 : 1;
      rail.style.setProperty(
        "--card-width",
        `${(w - (count - 1) * 16) / count}px`,
      );
    };
    const observer = new ResizeObserver(resize);
    observer.observe(rail);
    resize();

    let frame = 0;
    let last = 0;
    let carry = 0;
    let visible = false;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(rail);

    const animate = (now: number) => {
      const elapsed = last ? Math.min(now - last, 50) : 0;
      last = now;
      const span = group.current?.offsetWidth || 0;
      if (
        span &&
        now > manualUntil.current &&
        !interacting.current &&
        !paused.current &&
        !rail.contains(document.activeElement)
      ) {
        if (rail.scrollLeft >= span) rail.scrollLeft -= span;
        if (!reduced && visible && !document.hidden) {
          carry += elapsed * 0.025;
          const pixels = Math.floor(carry);
          if (pixels) {
            rail.scrollLeft += pixels;
            carry -= pixels;
          }
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
    };
  }, [reduced]);

  function move(direction: number) {
    const rail = viewport.current;
    const span = group.current?.offsetWidth;
    if (!rail || !span) return;
    const card = group.current?.firstElementChild as HTMLElement | null;
    const step = (card?.offsetWidth || 240) + 16;
    manualUntil.current = performance.now() + 1200;
    if (rail.scrollLeft >= span) rail.scrollLeft -= span;
    if (direction < 0 && rail.scrollLeft < step) rail.scrollLeft += span;
    rail.scrollBy({
      left: direction * step,
      behavior: reduced ? "instant" : "smooth",
    });
  }

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-label="Solutioneers product ecosystem"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") paused.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") paused.current = false;
      }}
    >
      <button
        className={`${styles.arrow} ${styles.previous}`}
        type="button"
        aria-label="Previous products"
        onClick={() => move(-1)}
      >
        <LuArrowLeft />
      </button>

      <div
        ref={viewport}
        className={styles.viewport}
        tabIndex={0}
        aria-label="Product cards. Use left and right arrow keys to browse."
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        onPointerDown={() => {
          interacting.current = true;
        }}
        onPointerUp={() => {
          interacting.current = false;
          manualUntil.current = performance.now() + 4000;
        }}
        onPointerCancel={() => {
          interacting.current = false;
          manualUntil.current = performance.now() + 4000;
        }}
        onPointerLeave={() => {
          interacting.current = false;
        }}
        onWheel={() => {
          manualUntil.current = performance.now() + 4000;
        }}
      >
        <div className={styles.track}>
          {[0, 1].map((copy) => (
            <div
              className={styles.group}
              key={copy}
              ref={copy === 0 ? group : undefined}
              aria-hidden={copy === 1 ? true : undefined}
            >
              {products.map((p) => (
                <article className={styles.card} key={p.name}>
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
                      tabIndex={copy === 1 ? -1 : undefined}
                    >
                      Visit product <LuArrowUpRight aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      className={styles.cta}
                      href="/#contact"
                      tabIndex={copy === 1 ? -1 : undefined}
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
              ))}
            </div>
          ))}
        </div>
      </div>

      <button
        className={`${styles.arrow} ${styles.next}`}
        type="button"
        aria-label="Next products"
        onClick={() => move(1)}
      >
        <LuArrowRight />
      </button>

      <div className={styles.caption}>
        <span>Explore our products. Built for real-world workflows.</span>
        <Link className={styles.viewAll} href="/products">
          View All Products <LuArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
