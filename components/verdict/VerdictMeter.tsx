"use client";

import { motion } from "motion/react";
import { CountUp } from "@/components/motion/CountUp";
import type { VerdictCounts } from "@/lib/types";
import { VERDICTS, VERDICT_LABEL, VERDICT_STYLE, percentages, topVerdict, totalVotes } from "@/lib/verdict";

/**
 * Horizontal stacked bar with the exact vote split.
 * "big" is the spot-page version; "compact" fits in cards.
 */
export function VerdictMeter({ votes, variant = "big" }: { votes: VerdictCounts; variant?: "big" | "compact" }) {
  const total = totalVotes(votes);
  const pct = percentages(votes);
  const top = topVerdict(votes);

  if (total === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line px-4 py-3 text-sm text-muted">
        No verdicts yet. Log the first visit to start the meter.
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-blush">
          {VERDICTS.map((v) =>
            pct[v] > 0 ? <span key={v} className={VERDICT_STYLE[v].bar} style={{ width: `${pct[v]}%` }} /> : null,
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Each segment grows in turn when the meter mounts, and slides when the split changes */}
      <div className="flex h-5 w-full gap-[3px] overflow-hidden rounded-full bg-blush/60">
        {VERDICTS.map((v, i) =>
          pct[v] > 0 ? (
            <motion.span
              key={v}
              className={`${VERDICT_STYLE[v].bar} first:rounded-l-full last:rounded-r-full`}
              initial={{ width: "0%" }}
              animate={{ width: `${pct[v]}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20, delay: i * 0.12 }}
              title={`${VERDICT_LABEL[v]}: ${pct[v]}%`}
            />
          ) : null,
        )}
      </div>
      <dl className="mt-4 grid grid-cols-4 gap-2">
        {[...VERDICTS].reverse().map((v) => (
          <div key={v} className={v === top ? "" : "opacity-80"}>
            <dd
              className={`font-display leading-none ${VERDICT_STYLE[v].text} ${
                v === top ? "text-[34px] md:text-[40px]" : "text-[26px] md:text-[30px]"
              }`}
            >
              <CountUp value={pct[v]} duration={1.2} />
              <span className="text-[0.55em]">%</span>
            </dd>
            <dt className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
              <span className={`h-2 w-2 rounded-full ${VERDICT_STYLE[v].dot}`} />
              {VERDICT_LABEL[v]}
            </dt>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[13px] text-muted">
        <CountUp value={total} /> verdicts. Never averaged into stars.
      </p>
    </div>
  );
}

// One-line text version: "58% Get It · 24% Must Try · 12% Okay-ish · 6% Skip"
export function VerdictSplitText({ votes }: { votes: VerdictCounts }) {
  const pct = percentages(votes);
  const order = [...VERDICTS].sort((a, b) => pct[b] - pct[a]);
  return (
    <span className="text-[12.5px] text-muted">
      {order.map((v, i) => (
        <span key={v}>
          {i > 0 && " · "}
          <span className={`font-semibold ${VERDICT_STYLE[v].text}`}>{pct[v]}%</span> {VERDICT_LABEL[v]}
        </span>
      ))}
    </span>
  );
}
