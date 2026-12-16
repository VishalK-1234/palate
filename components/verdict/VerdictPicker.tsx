"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import type { Verdict } from "@/lib/types";
import { VERDICTS, VERDICT_LABEL, VERDICT_STYLE } from "@/lib/verdict";

/**
 * Four verdict options. The chosen one gets a coloured pill that slides between options
 * and overshoots a little before settling (rubber band). While you point at one option,
 * the others dim (focus staging). "big" for the overall verdict, "small" per dish.
 */
export function VerdictPicker({
  value,
  onChange,
  size = "small",
  label,
}: {
  value: Verdict | null;
  onChange: (v: Verdict) => void;
  size?: "small" | "big";
  label: string;
}) {
  const id = useId();
  const [hover, setHover] = useState<Verdict | null>(null);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onMouseLeave={() => setHover(null)}
      className={`grid grid-cols-4 rounded-2xl bg-blush/70 p-1 ring-1 ring-inset ring-line ${size === "big" ? "gap-1" : "gap-0.5"}`}
    >
      {VERDICTS.map((v) => {
        const active = value === v;
        const s = VERDICT_STYLE[v];
        const dimmed = hover !== null && hover !== v && !active;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(v)}
            onMouseEnter={() => setHover(v)}
            className={`relative rounded-xl font-bold transition-opacity duration-200 ${
              size === "big" ? "px-1 py-3.5 text-[15px]" : "px-1 py-2 text-[12.5px]"
            } ${dimmed ? "opacity-45" : "opacity-100"}`}
          >
            {active && (
              <motion.span
                layoutId={`verdict-pill-${id}`}
                className={`absolute inset-0 rounded-xl ${s.bar} shadow-soft`}
                transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.9 }}
              />
            )}
            <span className={`relative flex flex-col items-center gap-1 ${active ? s.on : "text-ink-soft"}`}>
              {size === "big" && <span className={`h-2 w-2 rounded-full ${active ? "bg-current opacity-70" : s.dot}`} />}
              {VERDICT_LABEL[v]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
