"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUpRight,
  LuAudioLines,
  LuPause,
  LuPlay,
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
  const [playing, setPlaying] = useState(true);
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
        `${(w - (count - 1) * 14) / count}px`,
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
        if (playing && !reduced && visible && !document.hidden) {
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
  }, [playing, reduced]);

  function move(direction: number) {
    const rail = viewport.current;
    const span = group.current?.offsetWidth;
    if (!rail || !span) return;
    const card = group.current?.firstElementChild as HTMLElement | null;
    const step = (card?.offsetWidth || 240) + 14;
    manualUntil.current = performance.now() + 1200;
    if (direction < 0 && rail.scrollLeft < step) {
      rail.scrollLeft += span;
    } else if (direction > 0 && rail.scrollLeft + step >= span) {
      rail.scrollLeft -= span;
    }
    rail.scrollBy({
      left: direction * step,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  const renderCards = (isDuplicate: boolean) =>
    products.map((p) => {
      const href = p.url
        ? p.url
        : `/#contact`;
      return (
        <article
          className={styles.card}
          key={`${isDuplicate ? "dup-" : ""}${p.name}`}
          aria-hidden={isDuplicate ? "true" : undefined}
        >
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
              tabIndex={isDuplicate ? -1 : undefined}
            >
              Visit product <LuArrowUpRight aria-hidden="true" />
            </a>
          ) : (
            <a
              className={styles.cta}
              href={href}
              tabIndex={isDuplicate ? -1 : undefined}
              onClick={(e) => {
                if (onEnquire) {
                  e.preventDefault();
                  onEnquire(p);
                }
              }}
            >
              Enquire <LuArrowUpRight aria-hidden="true" />
            </a>
          )}
        </article>
      );
    });

  return (
    <div
      className={styles.wrapper}
      role="region"
      aria-label="Solutioneers product ecosystem"
    >
      <div className={styles.controls}>
        <div className={styles.arrows}>
          <button
            type="button"
            className={styles.controlBtn}
            onClick={() => move(-1)}
            aria-label="Previous product"
          >
            <LuArrowLeft />
          </button>
          <button
            type="button"
            className={styles.controlBtn}
            onClick={() => move(1)}
            aria-label="Next product"
          >
            <LuArrowRight />
          </button>
          <button
            type="button"
            className={styles.controlBtn}
            onClick={() => setPlaying((prev) => !prev)}
            aria-label={playing ? "Pause product marquee" : "Play product marquee"}
            aria-pressed={!playing}
          >
            {playing ? <LuPause /> : <LuPlay />}
          </button>
        </div>
        <Link className={styles.viewAll} href="/#contact">
          View All Products <LuArrowUpRight aria-hidden="true" />
        </Link>
      </div>

      <div
        ref={viewport}
        className={styles.viewport}
        onMouseEnter={() => {
          paused.current = true;
        }}
        onMouseLeave={() => {
          paused.current = false;
        }}
        onTouchStart={() => {
          interacting.current = true;
        }}
        onTouchEnd={() => {
          interacting.current = false;
          manualUntil.current = performance.now() + 1200;
        }}
      >
        <div ref={group} className={styles.group}>
          {renderCards(false)}
        </div>
        <div className={styles.group} aria-hidden="true">
          {renderCards(true)}
        </div>
      </div>
    </div>
  );
}
