"use client";

import { Fragment, useEffect, useRef } from "react";
import SolLauncherFigure from "./SolLauncherFigure";
import styles from "./CapabilityStrip.module.scss";

const stages = ["START.", "DESIGN.", "BUILD.", "GROW.", "TRANSFORM."];
const cycle = 13;
const step = 1.5;
const impact = (index: number) => 0.8 + index * step;

function flight(centers: number[]): Keyframe[] {
  if (!centers.length) return [];

  const kf = (
    s: number,
    x: number,
    y: number,
    r: number,
    opacity = 1,
    easing = "ease-in-out",
  ): Keyframe => ({
    offset: s / cycle,
    transform: `translate(${+x.toFixed(2)}px, ${y}px) rotate(${r}deg)`,
    opacity,
    easing,
  });

  const frames: Keyframe[] = [
    kf(0.22, centers[0], -9, -8, 0, "ease-out"),
    kf(0.48, centers[0], -6, -4, 1, "ease-in-out"),
    kf(0.6, centers[0], -3, -3, 1, "ease-in"),
  ];

  for (let i = 0; i < centers.length; i++) {
    const t = impact(i);
    const x = centers[i];
    frames.push(kf(t, x, 5, 4, 1, "ease-out"));

    if (i < centers.length - 1) {
      const next = centers[i + 1];
      const dx = next - x;
      frames.push(
        kf(t + 0.25, x + dx * 0.09, -3, 10, 1, "ease-in"),
        kf(t + 0.65, x + dx * 0.5, -9, 5, 1, "ease-out"),
        kf(t + 1.05, x + dx * 0.88, -6, -6, 1, "ease-out"),
        kf(t + 1.3, next, -3, -3, 1, "ease-in"),
      );
    }
  }

  const last = centers[centers.length - 1];
  const tEnd = impact(centers.length - 1);
  frames.push(
    kf(tEnd + 0.25, last, -3, 8, 1, "ease-in-out"),
    kf(6.25, last, -9, 12, 0, "linear"),
    kf(cycle, last, -9, 12, 0),
  );

  return frames;
}

function sequence(row: HTMLElement) {
  const tracks: Animation[] = [];
  const play = (target: Element, frames: Keyframe[]) => {
    tracks.push(
      target.animate(frames, { duration: cycle * 1000, iterations: Infinity }),
    );
  };
  const at = (seconds: number, props: Keyframe): Keyframe => ({
    offset: seconds / cycle,
    easing: "ease-out",
    ...props,
  });
  const hidden = { opacity: 0, transform: "translateY(7px)" };
  const visible = { opacity: 1, transform: "translateY(0)" };
  row.querySelectorAll("[data-word]").forEach((word, i) => {
    const start = i * step;
    play(word, [
      at(0, hidden),
      at(start, hidden),
      at(start + 0.35, { ...visible, color: "#cefa70" }),
      at(start + 0.78, { ...visible, color: "currentColor" }),
      at(12.55, visible),
      at(cycle, { ...visible, opacity: 0 }),
    ]);
  });

  const marks = Array.from(row.querySelectorAll<HTMLElement>("[data-mark]"));
  const centers = marks.map((mark, i) => {
    const t = impact(i);
    const resting = { opacity: 0, transform: "rotate(0deg) scale(.5)" };
    const settled = { opacity: 0.6, transform: "rotate(360deg) scale(1)" };
    play(mark, [
      at(0, resting),
      at(t - 0.2, resting),
      at(t, { opacity: 1, transform: "rotate(0deg) scale(1.15)" }),
      at(t + 0.28, { opacity: 1, transform: "rotate(200deg) scale(1.48)" }),
      at(t + 0.77, settled),
      at(12.55, settled),
      at(cycle, { ...settled, opacity: 0 }),
    ]);
    play(mark.firstElementChild!, [
      at(0, { opacity: 0, transform: "scale(.6)" }),
      at(t, { opacity: 0, transform: "scale(.6)" }),
      at(t + 0.08, { opacity: 1, transform: "scale(1)" }),
      at(t + 0.63, { opacity: 0, transform: "scale(2.2)" }),
      at(cycle, { opacity: 0, transform: "scale(2.2)" }),
    ]);
    return mark.offsetLeft + mark.offsetWidth / 2;
  });
  play(row.querySelector("[data-guide]")!, flight(centers));
  return tracks;
}

export default function CapabilityStrip() {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = strip.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!window.IntersectionObserver || !window.ResizeObserver || !row.animate)
      return;
    let inView = false;
    let tracks: Animation[] = [];
    const clear = () => {
      tracks.forEach((track) => track.cancel());
      tracks = [];
    };
    const sync = () => {
      clear();
      if (inView && !reduced.matches && !document.hidden)
        tracks = sequence(row);
    };
    const visibility = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.5;
        sync();
      },
      { threshold: 0.5 },
    );
    const sizes = new ResizeObserver(sync);
    sizes.observe(row);
    row.querySelectorAll("[data-word]").forEach((word) => sizes.observe(word));
    visibility.observe(row);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clear();
      sizes.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className={styles.strip}>
      <div className={`shell ${styles.row}`} ref={strip}>
        {stages.map((word, index) => (
          <Fragment key={word}>
            {index > 0 && (
              <span data-mark className={styles.mark} aria-hidden="true">
                <span className={styles.pulse} />
              </span>
            )}
            <span data-word className={styles.word}>
              {word}
            </span>
          </Fragment>
        ))}
        <span data-guide className={styles.guide} aria-hidden="true">
          <SolLauncherFigure />
        </span>
      </div>
    </div>
  );
}
