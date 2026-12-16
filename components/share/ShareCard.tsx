import { forwardRef } from "react";
import type { Spot, Verdict, VerdictCounts } from "@/lib/types";
import { VERDICTS, VERDICT_LABEL, VERDICT_STYLE, percentages } from "@/lib/verdict";
import { cityName } from "@/data";

// Background per verdict, so a friend can read the verdict from across the room
const BG: Record<Verdict, string> = {
  musttry: "linear-gradient(155deg, #7d36c8 0%, #4a1683 100%)",
  getit: "linear-gradient(155deg, #23a065 0%, #0d5e3b 100%)",
  okayish: "linear-gradient(155deg, #f2b42a 0%, #b97808 100%)",
  skip: "linear-gradient(155deg, #9d8d95 0%, #5d4c55 100%)",
};

export const ShareCard = forwardRef<
  HTMLDivElement,
  { spot: Spot; verdict: Verdict; order: string[]; votes: VerdictCounts; byline: string }
>(function ShareCard({ spot, verdict, order, votes, byline }, ref) {
  const pct = percentages(votes);
  return (
    <div
      ref={ref}
      className="relative flex aspect-square w-full max-w-[400px] flex-col overflow-hidden rounded-[28px] p-7 text-white"
      style={{ background: BG[verdict] }}
    >
      <span
        className="pointer-events-none absolute -right-10 -top-8 text-[220px] leading-none opacity-20"
        style={{ transform: "rotate(-12deg)" }}
        aria-hidden
      >
        {spot.cover.emoji}
      </span>

      <div className="relative flex items-center gap-2">
        <span className="font-display text-[24px] leading-none">Palate</span>
        <span className="mt-1 inline-flex h-2.5 overflow-hidden rounded-full ring-1 ring-white/50">
          <span className="w-1.5 bg-skip" />
          <span className="w-2 bg-okay" />
          <span className="w-3 bg-getit" />
          <span className="w-3.5 bg-[#b98bea]" />
        </span>
      </div>

      <div className="relative mt-auto">
        <p className="text-[14px] font-semibold opacity-85">{byline}</p>
        <p className="mt-1 font-display text-[64px] leading-[0.95]">{VERDICT_LABEL[verdict]}</p>
        <p className="mt-3 text-[22px] font-bold leading-tight">{spot.name}</p>
        <p className="text-[14px] opacity-85">
          {spot.area}, {cityName(spot.city)}
        </p>

        {order.length > 0 && (
          <div className="mt-4 rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
            <p className="text-[12px] font-semibold opacity-80">Order this</p>
            <p className="text-[17px] font-bold leading-snug">{order.join(" + ")}</p>
          </div>
        )}

        <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/20">
          {VERDICTS.map((v) =>
            pct[v] ? (
              <span
                key={v}
                className={v === "musttry" ? "bg-[#d2b0f5]" : VERDICT_STYLE[v].bar}
                style={{ width: `${pct[v]}%` }}
              />
            ) : null,
          )}
        </div>
        <p className="mt-1.5 text-[11.5px] opacity-80">
          Crowd: {pct.musttry}% Must Try, {pct.getit}% Get It. Demo data, fictional spot.
        </p>
      </div>
    </div>
  );
});
