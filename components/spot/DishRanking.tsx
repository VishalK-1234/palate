"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { DishStat } from "@/lib/selectors";
import type { CityId } from "@/lib/types";
import { rupees } from "@/lib/format";
import { VERDICTS, VERDICT_STYLE, percentages, topVerdict, totalVotes } from "@/lib/verdict";
import { VerdictChip } from "@/components/verdict/VerdictChip";

export function VegMark({ veg }: { veg: boolean }) {
  // Indian food-label convention: green dot for veg, brown triangle for non-veg
  return (
    <span
      className={`inline-grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[3px] border-[1.5px] ${
        veg ? "border-getit" : "border-[#8b3a1a]"
      }`}
      title={veg ? "Veg" : "Non-veg"}
      aria-label={veg ? "Veg" : "Non-veg"}
    >
      {veg ? (
        <span className="h-1.5 w-1.5 rounded-full bg-getit" />
      ) : (
        <span className="h-0 w-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-[#8b3a1a]" />
      )}
    </span>
  );
}

function MiniBar({ dish }: { dish: DishStat }) {
  const pct = percentages(dish.votes);
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-blush">
      {/* Sweeps in from the left the first time the row scrolls into view */}
      <motion.div
        className="flex h-full origin-left"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "0px 0px -5% 0px" }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {VERDICTS.map((v) => (pct[v] ? <span key={v} className={VERDICT_STYLE[v].bar} style={{ width: `${pct[v]}%` }} /> : null))}
      </motion.div>
    </div>
  );
}

export function DishRanking({ loved, skip, city }: { loved: DishStat[]; skip: DishStat[]; city?: CityId }) {
  return (
    <div>
      <ol className="divide-y divide-line">
        {loved.map((d, i) => {
          const top = topVerdict(d.votes)!;
          return (
            <li key={d.id} className="-mx-2 flex items-center gap-3.5 rounded-2xl px-2 py-3.5 transition-colors first:pt-2 hover:bg-blush/50">
              <span
                className={`w-7 shrink-0 text-center font-display leading-none ${
                  i === 0 ? "text-[30px] text-musttry" : "text-[22px] text-muted"
                }`}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <VegMark veg={d.veg} />
                  {city ? (
                    <Link
                      href={`/dish?q=${encodeURIComponent(d.name)}&city=${city}`}
                      className="truncate text-[16px] font-bold hover:text-musttry hover:underline"
                      title={`Where else to get ${d.name}`}
                    >
                      {d.name}
                    </Link>
                  ) : (
                    <p className="truncate text-[16px] font-bold">{d.name}</p>
                  )}
                  {d.price !== undefined && <span className="shrink-0 text-[13px] text-muted">{rupees(d.price)}</span>}
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="w-full max-w-[220px]">
                    <MiniBar dish={d} />
                  </div>
                  <span className="shrink-0 text-[12.5px] text-muted">
                    <b className="font-bold text-ink">{Math.round(d.loved * 100)}%</b> loved, {totalVotes(d.votes)} votes
                  </span>
                </div>
              </div>
              <span className="hidden shrink-0 sm:block">
                <VerdictChip verdict={top} size="sm" />
              </span>
            </li>
          );
        })}
      </ol>

      {skip.length > 0 && (
        <div className="mt-5 rounded-2xl bg-skip/10 p-4">
          <p className="text-[14px] font-bold text-skip-ink">Skip these</p>
          <ul className="mt-2 space-y-2">
            {skip.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 text-[14.5px]">
                <span className="flex min-w-0 items-center gap-2">
                  <VegMark veg={d.veg} />
                  <span className="truncate">{d.name}</span>
                </span>
                <span className="shrink-0 text-[12.5px] text-skip-ink">
                  {Math.round(d.skip * 100)}% say Skip or Okay-ish
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
