import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ViewTransition } from "react";
import type { ReactNode } from "react";
import type { SpotSummary } from "@/lib/selectors";
import { rupees } from "@/lib/format";
import { topVerdict } from "@/lib/verdict";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { VerdictMeter } from "@/components/verdict/VerdictMeter";
import { SpotPhoto } from "./SpotPhoto";

export const spotHref = (id: string) => `/spot?id=${id}`;

/** Portrait card, like a film poster on Letterboxd */
export function SpotPoster({
  s,
  overlay,
  footer,
  size = "md",
  morph = false,
}: {
  s: SpotSummary;
  overlay?: ReactNode;
  footer?: ReactNode;
  size?: "md" | "sm";
  /** Shares the photo with the spot page header, so it morphs on navigation. Only where names are unique on the page. */
  morph?: boolean;
}) {
  const top = topVerdict(s.votes);
  const photo = (
    <SpotPhoto
      spot={s.spot}
      width={400}
      className="aspect-[4/5] rounded-[18px] ring-1 ring-black/5 transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-lift [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-out group-hover:[&_img]:scale-[1.08]"
      emojiSize="text-5xl"
    />
  );
  return (
    <Link
      href={spotHref(s.spot.id)}
      className={`group block shrink-0 ${size === "sm" ? "w-[136px]" : "w-[164px] md:w-auto"}`}
    >
      <div className="relative">
        {morph ? <ViewTransition name={`spot-photo-${s.spot.id}`}>{photo}</ViewTransition> : photo}
        {overlay && <div className="absolute inset-x-2 bottom-2">{overlay}</div>}
        {/* Hover cue: a gold arrow slides into the corner */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-2 top-2 grid h-8 w-8 translate-x-1 -translate-y-1 place-items-center rounded-full bg-gold text-on-gold opacity-0 shadow-soft transition-[opacity,translate] duration-300 group-hover:-translate-y-1 group-hover:translate-x-0 group-hover:opacity-100"
        >
          <ArrowUpRight size={16} strokeWidth={2.6} />
        </span>
      </div>
      <h3 className="mt-2 line-clamp-1 text-[15px] font-bold leading-tight">{s.spot.name}</h3>
      <p className="line-clamp-1 text-[12.5px] text-muted">
        {s.spot.area} · {rupees(s.spot.avgSpend)} for one
      </p>
      {footer ?? (
        <div className="mt-1.5 flex items-center gap-1.5">
          {top ? <VerdictChip verdict={top} size="sm" suffix={`${s.pct[top]}%`} /> : <span className="text-[12px] text-muted">New</span>}
        </div>
      )}
    </Link>
  );
}

/** Horizontal list row with a square photo */
export function SpotRow({ s, rank, note, right }: { s: SpotSummary; rank?: number; note?: string; right?: ReactNode }) {
  const top = topVerdict(s.votes);
  return (
    <Link
      href={spotHref(s.spot.id)}
      className="group flex min-w-0 gap-3.5 rounded-[20px] bg-card p-3 ring-1 ring-line transition-[box-shadow,translate,background-color] duration-300 hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="relative shrink-0">
        <SpotPhoto
          spot={s.spot}
          width={200}
          className="h-20 w-20 rounded-2xl [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-110"
          emojiSize="text-4xl"
        />
        {rank !== undefined && (
          <span className="absolute -left-1.5 -top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink font-display text-[15px] text-paper">
            {rank}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 truncate text-[16px] font-bold leading-tight">{s.spot.name}</h3>
          {right ?? (top && <VerdictChip verdict={top} size="sm" suffix={`${s.pct[top]}%`} />)}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-muted">
          {s.spot.area} · {s.spot.cuisines.slice(0, 2).join(", ")} · {rupees(s.spot.avgSpend)} for one
        </p>
        {note ? (
          <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-snug text-ink-soft">{note}</p>
        ) : (
          <div className="mt-2.5">
            <VerdictMeter votes={s.votes} variant="compact" />
          </div>
        )}
      </div>
    </Link>
  );
}

/** Horizontal scroller on mobile, grid on desktop */
export function PosterRow({ children, cols = 5 }: { children: ReactNode; cols?: 4 | 5 | 6 }) {
  const grid = { 4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6" }[cols];
  return (
    <div className={`no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:gap-5 md:px-0 ${grid}`}>
      {children}
    </div>
  );
}
