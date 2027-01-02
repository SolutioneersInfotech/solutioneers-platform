"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LuArrowLeft,
  LuArrowRight,
  LuPause,
  LuPlay,
  LuPlus,
} from "react-icons/lu";
import { industries } from "@/lib/offerings";
import styles from "./IndustryCarousel.module.scss";

export default function IndustryCarousel() {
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
      const count =
        rail.clientWidth >= 850 ? 3 : rail.clientWidth >= 540 ? 2 : 1;
      rail.style.setProperty(
        "--card-width",
        `${(rail.clientWidth - (count - 1) * 16) / count}px`,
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
    const card = group.current?.firstElementChild as HTMLElement;
    const step = card.offsetWidth + 16;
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
      aria-label="Industries carousel"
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
        aria-label="Previous industries"
        onClick={() => move(-1)}
      >
        <LuArrowLeft />
      </button>
      <div
        className={styles.viewport}
        ref={viewport}
        tabIndex={0}
        aria-label="Industry cards. Use left and right arrow keys to browse."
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
              {industries.map((industry, index) => (
                <Link
                  className={`industry-card ${styles.card}`}
                  href={`/industries/${industry.slug}`}
                  key={industry.slug}
                  tabIndex={copy === 1 ? -1 : undefined}
                  prefetch={false}
                >
                  <Image
                    className={styles.photo}
                    src={`/industries/${industry.slug}.webp`}
                    alt=""
                    fill
                    unoptimized
                  />
                  <span className="industry-number">
                    {String(index + 1).padStart(2, "0")} /
                  </span>
                  <h3>
                    {industry.title}
                    <LuPlus />
                  </h3>
                  <p>{industry.description}</p>
                  <span className="industry-cta">Explore possibilities ↗</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button
        className={`${styles.arrow} ${styles.next}`}
        type="button"
        aria-label="Next industries"
        onClick={() => move(1)}
      >
        <LuArrowRight />
      </button>
      <div className={styles.caption}>
        <span>Explore your industry. Find your next possibility.</span>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            aria-label={
              playing
                ? "Pause automatic scrolling"
                : "Resume automatic scrolling"
            }
          >
            {playing ? <LuPause /> : <LuPlay />}
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </div>
    </div>
  );
}
