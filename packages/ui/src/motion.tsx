"use client";

import { useCallback, useEffect, useRef, useState, type AnimationEvent, type HTMLAttributes, type ReactNode } from "react";

/** True once the element has been on screen. The ref goes on the element to watch. */
export function useReveal<T extends Element>() {
  const [shown, setShown] = useState(false);
  const ref = useCallback((node: T | null) => {
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, shown] as const;
}

/** A block whose bars (.grow-x, .grow-y) and late labels (.arrive) play when it scrolls into view. */
export function Reveal({ as: Tag = "div", children, ...rest }: { as?: "div" | "ul" | "ol" } & HTMLAttributes<HTMLElement>) {
  const [ref, shown] = useReveal<HTMLElement>();
  return (
    <Tag {...rest} ref={ref as never} data-revealed={shown}>
      {children}
    </Tag>
  );
}

const WAIT = 250; // lets the page arrive first
const LENGTH = 1500;

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const [ref, shown] = useReveal<HTMLSpanElement>();
  const [now, setNow] = useState(0);
  const at = useRef(0); // where the last run got to, so a changed figure counts on from there

  useEffect(() => {
    if (!shown) return;
    const from = at.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let began: number | undefined;
    const tick = (time: number) => {
      began ??= time;
      const done = still ? 1 : Math.min(1, Math.max(0, time - began - WAIT) / LENGTH);
      at.current = Math.round(from + (to - from) * (1 - (1 - done) ** 4));
      setNow(at.current);
      if (done < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, to]);

  const final = `${to}${suffix}`;
  return (
    <span ref={ref} className="tabular-nums">
      {now === to ? (
        final
      ) : (
        // Screen readers get the real figure, never the ones passing by.
        <>
          <span aria-hidden="true">
            {now}
            {suffix}
          </span>
          <span className="sr-only">{final}</span>
        </>
      )}
    </span>
  );
}

/** Counts up to a figure such as 12, "45%" or "32 days". Anything else is shown as it is. */
export function CountUp({ value }: { value: ReactNode }) {
  const match = typeof value === "number" || typeof value === "string" ? String(value).match(/^(\d+)(\D*)$/) : null;
  return match ? <Counter to={Number(match[1])} suffix={match[2]!} /> : <>{value}</>;
}

/**
 * Keeps something on screen long enough to animate out. Render while `present`, put `props` on the
 * animated element and style its [data-state="closed"].
 */
export function usePresence(open: boolean) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  return {
    present,
    props: {
      "data-state": open ? "open" : "closed",
      inert: !open,
      onAnimationEnd: (event: AnimationEvent) => {
        if (!open && event.target === event.currentTarget) setPresent(false);
      },
    },
  };
}
