"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/**
 * Number that counts up from zero the first time it scrolls into view,
 * then rolls to each new value (e.g. 1,430 → 1,431 when you add a verdict).
 */
export function CountUp({ value, duration = 1.1, className = "" }: { value: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const shown = useRef(0);
  const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce) {
      el.textContent = fmt(value);
      shown.current = value;
      return;
    }
    const from = shown.current;
    const controls = animate(from, value, {
      duration: from === 0 ? duration : 0.5,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v);
        shown.current = v;
      },
    });
    return () => controls.stop();
  }, [value, inView, reduce, duration]);

  // Server and first paint show the real number, so nothing reads as 0 without JS
  return (
    <span ref={ref} className={`tnum ${className}`}>
      {fmt(value)}
    </span>
  );
}
