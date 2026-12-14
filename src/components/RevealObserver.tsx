"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TARGETS: [selector: string, threshold: number][] = [
  [".reveal", 0.1],
  [".villa-card-reveal", 0.15],
];

/**
 * Scroll-reveal for `.reveal` and `.villa-card-reveal` elements.
 * Adds `js-enabled` to <html> (CSS only hides reveal targets when it is present)
 * and re-scans on every client-side navigation and DOM change.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add("js-enabled");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observers = TARGETS.map(([selector, threshold]) => {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              io.unobserve(entry.target);
            }
          }
        },
        { threshold, rootMargin: "0px 0px -50px 0px" },
      );
      return { selector, io };
    });

    const scan = () => {
      for (const { selector, io } of observers) {
        document.querySelectorAll(`${selector}:not(.visible)`).forEach((el) => io.observe(el));
      }
    };
    scan();

    // Catch elements rendered later (e.g. after filtering the villa grid).
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      observers.forEach(({ io }) => io.disconnect());
    };
  }, [pathname]);

  return null;
}
