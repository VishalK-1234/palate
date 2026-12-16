"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

/**
 * Mask reveal for headings, the same move as the landing hero:
 * each word rises out of its own clipping box, one after another.
 * Plays once when the heading first enters the viewport.
 */
export function RevealText({
  text,
  as = "h1",
  className = "",
  delay = 0,
  stagger = 0.045,
  accent,
}: {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Optional trailing node (e.g. a coloured word) revealed with the last word */
  accent?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(" ");
  const parts: ReactNode[] = words.map((w, i) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        className="inline-block"
        variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
        transition={{ duration: 0.62, ease: [0.2, 0.8, 0.2, 1], delay: delay + i * stagger }}
      >
        {w}
        {i < words.length - 1 || accent ? " " : ""}
      </motion.span>
    </span>
  ));
  if (accent)
    parts.push(
      <span key="accent" className="inline-block overflow-hidden pb-[0.08em] align-bottom">
        <motion.span
          className="inline-block"
          variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
          transition={{ duration: 0.62, ease: [0.2, 0.8, 0.2, 1], delay: delay + words.length * stagger }}
        >
          {accent}
        </motion.span>
      </span>,
    );

  return (
    <Tag
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      aria-label={typeof accent === "string" ? `${text} ${accent}` : text}
    >
      {parts}
    </Tag>
  );
}
