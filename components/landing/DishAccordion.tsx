"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { photoCandidates } from "@/components/spot/SpotPhoto";
import { FallbackImg } from "@/components/spot/SpotPhoto";
import { VERDICTS, VERDICT_STYLE } from "@/lib/verdict";
import type { SpotSummary } from "@/lib/selectors";
import { cityName } from "@/data";

export interface AccordionItem {
  s: SpotSummary;
  dish: string;
}

/**
 * Image accordion: hover (or tap) a photo and it widens while the others narrow.
 * The open panel shows the dish, where it's from, and the spot's vote split.
 */
export function DishAccordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="flex h-[440px] gap-2 md:h-[560px] md:gap-3">
      {items.map(({ s, dish }, i) => {
        const on = open === i;
        return (
          <motion.button
            key={s.spot.id}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
            animate={{ flexGrow: on ? 5 : 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 26 }}
            className="relative min-w-0 basis-0 overflow-hidden rounded-[26px] bg-blush text-left whitespace-normal"
            aria-label={`${dish} at ${s.spot.name}`}
            aria-expanded={on}
          >
            <motion.div className="absolute inset-0" animate={{ scale: on ? 1 : 1.25 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
              <FallbackImg ids={photoCandidates(s.spot)} width={900} eager={i < 2} className="h-full w-full object-cover" />
            </motion.div>
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <motion.div
              className="absolute inset-x-0 bottom-0 whitespace-normal p-5 text-white md:p-6"
              animate={{ opacity: on ? 1 : 0, y: on ? 0 : 20 }}
              transition={{ duration: 0.35, delay: on ? 0.18 : 0 }}
            >
              <p className="text-[14px] font-semibold text-white/70">
                {s.spot.area}, {cityName(s.spot.city)}
              </p>
              <p className="mt-1 font-display text-[30px] leading-[1] md:text-[40px]">{dish}</p>
              <p className="mt-1 text-[14px] text-white/80">at {s.spot.name}</p>
              <div className="mt-4 flex h-2 w-full max-w-[320px] gap-[3px]">
                {VERDICTS.map((v) => (
                  <motion.span
                    key={v}
                    className={`rounded-full ${VERDICT_STYLE[v].bar}`}
                    initial={false}
                    animate={{ flexGrow: on ? Math.max(s.pct[v], 1) : 1 }}
                    transition={{ type: "spring", stiffness: 120, damping: 20, delay: on ? 0.25 : 0 }}
                    style={{ flexBasis: 0 }}
                  />
                ))}
              </div>
              <p className="tnum mt-2 text-[13.5px] font-semibold">
                <span className="text-gold">{s.pct.musttry}% Must Try</span>
                <span className="text-white/70"> · {s.total.toLocaleString("en-IN")} verdicts</span>
              </p>
            </motion.div>
            {/* Collapsed panels show a vertical label */}
            <motion.span
              className="absolute bottom-5 left-1/2 hidden origin-bottom-left -rotate-90 text-[14px] font-semibold text-white md:block"
              style={{ translateX: "50%" }}
              animate={{ opacity: on ? 0 : 0.9 }}
            >
              {dish}
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}
