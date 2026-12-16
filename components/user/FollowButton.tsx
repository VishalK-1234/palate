"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, UserPlus } from "lucide-react";
import { useStore } from "@/lib/store";

/**
 * Follow toggle. The pill resizes smoothly between "Follow" and "Following",
 * the icon spins in, the label blur-crossfades, and following sends out a small gold ring.
 */
export function FollowButton({ userId, size = "md" }: { userId: string; size?: "sm" | "md" }) {
  const { data, toggleFollow } = useStore();
  const on = data.follows.includes(userId);
  const icon = size === "sm" ? 14 : 16;
  return (
    <motion.button
      layout
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFollow(userId);
      }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 500, damping: 32 }}
      aria-pressed={on}
      className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full font-bold transition-colors duration-300 ${
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]"
      } ${on ? "bg-card text-ink ring-1 ring-inset ring-line hover:bg-blush" : "bg-ink text-paper hover:bg-ink-soft"}`}
    >
      <AnimatePresence initial={false}>
        {on && (
          <motion.span
            key="ring"
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-gold"
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: 1.35, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={on ? "on" : "off"}
          layout
          className="inline-flex items-center gap-1.5"
          initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          exit={{ opacity: 0, filter: "blur(4px)", y: -6 }}
          transition={{ duration: 0.2 }}
        >
          <motion.span initial={{ rotate: -90, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}>
            {on ? <Check size={icon} strokeWidth={2.8} className="text-getit-ink" /> : <UserPlus size={icon} />}
          </motion.span>
          {on ? "Following" : "Follow"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
