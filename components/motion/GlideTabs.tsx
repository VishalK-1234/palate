"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { motion, useSpring } from "motion/react";

/**
 * Tab pill glide: when the active tab changes, the pill's leading edge moves first
 * and the trailing edge catches up, so it stretches like a caterpillar.
 * Children must carry data-tab="<key>" on each tab element.
 */
export function GlideTabs({
  active,
  children,
  className = "",
  pillClassName = "bg-ink",
  variant = "pill",
}: {
  active: string | null;
  children: ReactNode;
  className?: string;
  pillClassName?: string;
  variant?: "pill" | "underline";
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const prevLeft = useRef<number | null>(null);
  const fast = { stiffness: 520, damping: 40 };
  const slow = { stiffness: 210, damping: 30 };
  const left = useSpring(0, slow);
  const right = useSpring(0, slow);
  const top = useSpring(0, fast);
  const height = useSpring(0, fast);
  const opacity = useSpring(0, { stiffness: 300, damping: 30 });

  useLayoutEffect(() => {
    const el = wrap.current?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!el || !wrap.current) {
      opacity.set(0);
      return;
    }
    const box = wrap.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const l = r.left - box.left;
    const rt = box.right - r.right;
    const first = prevLeft.current === null;
    const movingRight = !first && l > (prevLeft.current ?? 0);
    // The edge in the direction of travel gets the fast spring
    left.stop();
    right.stop();
    (movingRight ? right : left).set(movingRight ? rt : l);
    if (first) {
      left.jump(l);
      right.jump(rt);
      top.jump(r.top - box.top);
      height.jump(r.height);
    } else {
      setTimeout(() => (movingRight ? left : right).set(movingRight ? l : rt), 70);
      top.set(r.top - box.top);
      height.set(r.height);
    }
    opacity.set(1);
    prevLeft.current = l;
  }, [active, left, right, top, height, opacity]);

  return (
    <div ref={wrap} className={`relative ${className}`}>
      <motion.span
        aria-hidden
        className={`pointer-events-none absolute ${variant === "pill" ? "rounded-full" : "rounded-full"} ${pillClassName}`}
        style={
          variant === "pill"
            ? { left, right, top, height, opacity }
            : { left, right, bottom: -1, height: 3, opacity }
        }
      />
      {children}
    </div>
  );
}
