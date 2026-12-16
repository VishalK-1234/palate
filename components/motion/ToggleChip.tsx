"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Filter chip. Turning it on fills it and slides a tick in from the left,
 * so the chip grows to make room instead of jumping.
 */
export function ToggleChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      aria-pressed={on}
      whileTap={{ scale: 0.93 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[14px] font-semibold transition-colors duration-200 ${
        on ? "bg-ink text-paper" : "text-ink-soft ring-1 ring-inset ring-line hover:bg-blush hover:text-ink"
      }`}
    >
      <AnimatePresence initial={false}>
        {on && (
          <motion.span
            key="tick"
            initial={{ width: 0, opacity: 0, scale: 0.4 }}
            animate={{ width: 20, opacity: 1, scale: 1 }}
            exit={{ width: 0, opacity: 0, scale: 0.4 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="inline-flex overflow-hidden"
          >
            <Check size={15} strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
      <motion.span layout="position">{children}</motion.span>
    </motion.button>
  );
}
