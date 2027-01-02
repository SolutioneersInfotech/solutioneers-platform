"use client";
import { useEffect } from "react";
function prepareAboutSequence() {
  const lastLetter = document.querySelector(".about-intro em span:last-child");
  const copy = document.querySelector(".about-copy");
  if (!lastLetter || !copy) return;

  const controller = new AbortController();
  const { signal } = controller;
  copy.classList.add("awaiting-intro");

  const startWhenCentred = () => {
    const { top, height } = copy.getBoundingClientRect();
    if (top >= window.innerHeight || top + height <= 0) {
      copy.classList.replace("highlight-sequence", "awaiting-intro");
      return;
    }
    const distance = top + height / 2 - window.innerHeight / 2;
    if (Math.abs(distance) > window.innerHeight * 0.18) return;
    copy.classList.replace("awaiting-intro", "highlight-sequence");
  };

  lastLetter.addEventListener(
    "animationend",
    () => {
      window.addEventListener("scroll", startWhenCentred, {
        passive: true,
        signal,
      });
      window.addEventListener("resize", startWhenCentred, { signal });
      startWhenCentred();
    },
    { once: true, signal },
  );

  return () => {
    controller.abort();
    copy.classList.remove("awaiting-intro", "highlight-sequence");
  };
}

export default function ScrollEffects() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanUpAbout = prepareAboutSequence();
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    const elements = document.querySelectorAll(
      ".service-card, .article-card, .section-heading, .process-grid article, .about-intro",
    );
    elements.forEach((el) => {
      el.classList.add("reveal-ready");
      observer.observe(el);
    });
    return () => {
      cleanUpAbout?.();
      observer.disconnect();
      elements.forEach((el) => el.classList.remove("reveal-ready"));
    };
  }, []);
  return null;
}
