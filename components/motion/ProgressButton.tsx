"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

type Phase = "idle" | "busy" | "done";

/**
 * Button to progress: the button itself becomes the progress bar, shows a check,
 * then turns back into a button (or hands off to onDone, for example a navigation).
 * `action` runs first; return false (e.g. failed validation) and nothing animates.
 */
export function ProgressButton({
  children,
  busyLabel,
  doneLabel = "Done",
  action,
  onDone,
  duration = 900,
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  busyLabel?: string;
  doneLabel?: string;
  action: () => boolean | void | Promise<boolean | void>;
  onDone?: () => void;
  duration?: number;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("idle");

  const run = async () => {
    if (phase !== "idle") return;
    const ok = await action();
    if (ok === false) return;
    setPhase("busy");
    setTimeout(() => {
      setPhase("done");
      setTimeout(() => {
        if (onDone) onDone();
        else setPhase("idle");
      }, 700);
    }, duration);
  };

  const label = phase === "busy" ? (busyLabel ?? children) : phase === "done" ? doneLabel : children;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => {
        if (type === "submit") e.preventDefault();
        run();
      }}
      aria-live="polite"
      className={`relative overflow-hidden transition-[background-color,opacity] duration-300 disabled:opacity-40 ${className}`}
    >
      {/* The bar grows inside the button, as if the button were the track */}
      <AnimatePresence>
        {phase !== "idle" && (
          <motion.span
            aria-hidden
            className="absolute inset-y-0 left-0 bg-ink/18"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration / 1000, ease: [0.4, 0, 0.2, 1] }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={phase}
          initial={{ opacity: 0, filter: "blur(6px)", y: 6 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          exit={{ opacity: 0, filter: "blur(6px)", y: -6 }}
          transition={{ duration: 0.22 }}
          className="relative inline-flex items-center justify-center gap-2"
        >
          {phase === "done" && <Check size={18} strokeWidth={2.8} />}
          {label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
