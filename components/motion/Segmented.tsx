"use client";

import { useId } from "react";
import { motion } from "motion/react";

/**
 * Choice chips where the selected highlight slides from the old choice to the new one
 * with a little rubber-band overshoot, the same feel as the verdict picker.
 */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  className = "flex flex-wrap gap-1.5",
  label,
}: {
  options: { value: T; label: React.ReactNode }[];
  value: T | null;
  onChange: (v: T) => void;
  className?: string;
  label?: string;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className={className}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <motion.button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            whileTap={{ scale: 0.94 }}
            className={`relative h-10 rounded-xl px-3 text-[14px] font-bold transition-colors duration-200 ${
              on ? "text-paper" : "text-ink-soft ring-1 ring-inset ring-line hover:bg-blush hover:text-ink"
            }`}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-xl bg-ink"
                transition={{ type: "spring", stiffness: 480, damping: 24 }}
              />
            )}
            <span className="relative z-10">{o.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
