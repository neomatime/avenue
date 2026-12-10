"use client";

import { useEffect } from "react";

/**
 * Reveals every `data-reveal` element as it scrolls into view, once. Mount it a single time.
 * Content already on screen is never hidden, so first paint is unaffected.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealState = "shown";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const scan = () => {
      for (const element of document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal-state])")) {
        const onScreen = element.getBoundingClientRect().top < window.innerHeight;
        element.dataset.revealState = onScreen ? "visible" : "hidden";
        if (!onScreen) observer.observe(element);
      }
    };

    scan();
    // New pages arrive by client-side navigation.
    const pages = new MutationObserver(scan);
    pages.observe(document.body, { childList: true, subtree: true });
    return () => {
      pages.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
