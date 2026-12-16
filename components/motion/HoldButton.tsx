"use client";

import { useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Check } from "lucide-react";

/**
 * Hold to confirm: press and hold to fill the button. Let go early and it drains back.
 * Used for destructive actions so a stray tap can't delete anything.
 */
export function HoldButton({
  children,
  onConfirm,
  duration = 1100,
  className = "",
  tone = "danger",
}: {
  children: ReactNode;
  onConfirm: () => void;
  duration?: number;
  className?: string;
  tone?: "danger" | "neutral";
}) {
  const progress = useMotionValue(0);
  const width = useTransform(progress, (v) => `${v * 100}%`);
  const [done, setDone] = useState(false);
  const anim = useRef<ReturnType<typeof animate> | null>(null);

  const start = () => {
    if (done) return;
    anim.current?.stop();
    anim.current = animate(progress, 1, {
      duration: (duration / 1000) * (1 - progress.get()),
      ease: "linear",
      onComplete: () => {
        setDone(true);
        onConfirm();
        setTimeout(() => {
          setDone(false);
          progress.set(0);
        }, 1200);
      },
    });
  };
  const cancel = () => {
    if (done) return;
    anim.current?.stop();
    anim.current = animate(progress, 0, { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] });
  };

  const fill = tone === "danger" ? "bg-okay/35" : "bg-ink/15";
  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && start()}
      onKeyUp={(e) => (e.key === " " || e.key === "Enter") && cancel()}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative select-none overflow-hidden ${className}`}
    >
      <motion.span aria-hidden className={`absolute inset-y-0 left-0 ${fill}`} style={{ width }} />
      <span className="relative inline-flex items-center gap-1.5">
        {done ? (
          <>
            <Check size={15} strokeWidth={2.6} /> Done
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
}
