"use client";

import { useId } from "react";
import { motion } from "motion/react";

/**
 * Liquid heart: liking fills the heart like a glass. The surface sloshes, then settles.
 * Unliking drains it.
 */
export function LiquidHeart({ filled, size = 24, color = "#e5484d" }: { filled: boolean; size?: number; color?: string }) {
  const id = useId().replace(/:/g, "");
  const heart =
    "M12 20.5s-7.5-4.4-9.3-9.2C1.6 8.3 3.4 4.8 6.8 4.6c2-.1 3.6 1 5.2 3 1.6-2 3.2-3.1 5.2-3 3.4.2 5.2 3.7 4.1 6.7-1.8 4.8-9.3 9.2-9.3 9.2z";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <clipPath id={`h-${id}`}>
          <path d={heart} />
        </clipPath>
      </defs>
      <g clipPath={`url(#h-${id})`}>
        {/* The liquid: a wave wider than the heart that rises and slides sideways */}
        <motion.g
          initial={false}
          animate={{ y: filled ? 0 : 22 }}
          transition={filled ? { type: "spring", stiffness: 140, damping: 9, mass: 0.9 } : { duration: 0.45, ease: [0.4, 0, 0.6, 1] }}
        >
          <motion.path
            d="M-12 4 Q-9 2 -6 4 T0 4 T6 4 T12 4 T18 4 T24 4 T30 4 T36 4 V30 H-12 Z"
            fill={color}
            animate={{ x: filled ? [0, -12, 0] : 0, rotate: filled ? [0, -6, 4, -2, 0] : 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        </motion.g>
      </g>
      <path d={heart} fill="none" stroke={filled ? color : "currentColor"} strokeWidth="1.9" strokeLinejoin="round" />
    </svg>
  );
}
