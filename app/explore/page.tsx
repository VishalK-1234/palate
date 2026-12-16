"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Heart, IndianRupee, LayoutGrid, Map as MapIcon, Search, SlidersHorizontal, Sparkles, TrendingUp, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { cityName, getCity } from "@/data";
import { dishHits, hiddenGems, isLateNight, isOpenNow, rankScore, searchSpots, summarise, type SpotSummary } from "@/lib/selectors";
import { SPEND_BUCKETS, TYPE_LABEL, inBucket, priceLevel, rupees } from "@/lib/format";
import type { SpotType } from "@/lib/types";
import { VERDICTS, VERDICT_LABEL, VERDICT_STYLE, topVerdict, totalVotes } from "@/lib/verdict";
import { SpotPoster, spotHref } from "@/components/spot/SpotCard";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { VerdictSplitText } from "@/components/verdict/VerdictMeter";
import { EmptyState } from "@/components/shell/Section";
import { Sheet } from "@/components/shell/Sheet";
import { SpotMapLoader } from "@/components/map/SpotMapLoader";
import { SortMenu, type SortOption } from "@/components/explore/SortMenu";
import { ToggleChip } from "@/components/motion/ToggleChip";
import { RevealText } from "@/components/motion/RevealText";

type Sort = "loved" | "musttry" | "trending" | "votes" | "cheap";
const SORTS: SortOption<Sort>[] = [
  { value: "loved", label: "Most loved", hint: "Most Get It and Must Try, weighted by how many voted", icon: Heart },
  { value: "musttry", label: "Most Must Try", hint: "Highest share of Must Try verdicts", icon: Sparkles },
  { value: "trending", label: "Trending", hint: "Most reviews in the last three weeks", icon: TrendingUp },
  { value: "votes", label: "Most verdicts", hint: "Where the most people have weighed in", icon: Users },
  { value: "cheap", label: "Cheapest first", hint: "Lowest average spend per person", icon: IndianRupee },
];

interface Filters {
  spend: string[];
  veg: boolean;
  nonveg: boolean;
  types: SpotType[];
  cuisines: string[];
  occasions: string[];
  openNow: boolean;
  late: boolean;
  gems: boolean;
}

export default function ExplorePage() {
  return (
    <Suspense>
      <Explore />
    </Suspense>
  );
}

function Explore() {
  const params = useSearchParams();
  const { data, city } = useStore();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<Sort>((params.get("sort") as Sort) || "loved");
  const [view, setView] = useState<"grid" | "map">(params.get("view") === "map" ? "map" : "grid");
  const [sheet, setSheet] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [now] = useState(() => new Date());
  const [f, setF] = useState<Filters>({
    spend: params.get("spend") ? [params.get("spend")!] : [],
    veg: params.get("veg") === "1",
    nonveg: false,
    types: params.get("type") ? [params.get("type") as SpotType] : [],
    cuisines: params.get("cuisine") ? [params.get("cuisine")!] : [],
    occasions: [],
    openNow: false,
    late: params.get("late") === "1",
    gems: params.get("gems") === "1",
  });

  const all = useMemo(() => summarise(data, city), [data, city]);
  const cuisines = useMemo(() => [...new Set(all.flatMap((s) => s.spot.cuisines))].sort(), [all]);
  const occasions = useMemo(() => [...new Set(all.flatMap((s) => s.spot.occasions))].sort(), [all]);
  const gemIds = useMemo(() => new Set(hiddenGems(all).map((s) => s.spot.id)), [all]);
  const dishes = useMemo(() => (q.trim().length >= 3 ? dishHits(data, city, q) : []), [data, city, q]);

  const results = useMemo(() => {
    const list = searchSpots(all, q).filter(
      ({ spot }) =>
        (!f.spend.length || f.spend.some((b) => inBucket(spot.avgSpend, b))) &&
        (!f.veg || spot.diet === "veg") &&
        (!f.nonveg || spot.diet !== "veg") &&
        (!f.types.length || f.types.includes(spot.type)) &&
        (!f.cuisines.length || spot.cuisines.some((c) => f.cuisines.includes(c))) &&
        (!f.occasions.length || spot.occasions.some((o) => f.occasions.includes(o))) &&
        (!f.openNow || isOpenNow(spot, now)) &&
        (!f.late || isLateNight(spot)) &&
        (!f.gems || gemIds.has(spot.id)),
    );
    const cmp: Record<Sort, (a: SpotSummary, b: SpotSummary) => number> = {
      loved: (a, b) => rankScore(b) - rankScore(a),
      musttry: (a, b) => b.pct.musttry - a.pct.musttry,
      trending: (a, b) => b.recentReviews - a.recentReviews || b.total - a.total,
      votes: (a, b) => b.total - a.total,
      cheap: (a, b) => a.spot.avgSpend - b.spot.avgSpend,
    };
    return [...list].sort(cmp[sort]);
  }, [all, q, f, sort, now, gemIds]);

  const chips: { label: string; clear: () => void }[] = [
    ...f.spend.map((b) => ({
      label: SPEND_BUCKETS.find((x) => x.id === b)?.label ?? b,
      clear: () => setF({ ...f, spend: f.spend.filter((x) => x !== b) }),
    })),
    ...(f.veg ? [{ label: "Pure veg", clear: () => setF({ ...f, veg: false }) }] : []),
    ...(f.nonveg ? [{ label: "Serves non-veg", clear: () => setF({ ...f, nonveg: false }) }] : []),
    ...f.types.map((t) => ({ label: TYPE_LABEL[t], clear: () => setF({ ...f, types: f.types.filter((x) => x !== t) }) })),
    ...f.cuisines.map((c) => ({ label: c, clear: () => setF({ ...f, cuisines: f.cuisines.filter((x) => x !== c) }) })),
    ...f.occasions.map((o) => ({ label: o, clear: () => setF({ ...f, occasions: f.occasions.filter((x) => x !== o) }) })),
    ...(f.openNow ? [{ label: "Open now", clear: () => setF({ ...f, openNow: false }) }] : []),
    ...(f.late ? [{ label: "Late night", clear: () => setF({ ...f, late: false }) }] : []),
    ...(f.gems ? [{ label: "Hidden gems", clear: () => setF({ ...f, gems: false }) }] : []),
  ];

  const toggleIn = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const chip = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-[14px] font-semibold ring-1 ring-inset transition-[background-color,color,scale] duration-200 active:scale-95 ${on ? "bg-ink text-paper ring-ink" : "ring-line hover:bg-blush"}`;

  const quick = (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 md:mx-0 md:px-0">
      <ToggleChip on={f.openNow} onClick={() => setF({ ...f, openNow: !f.openNow })}>
        Open now
      </ToggleChip>
      <ToggleChip on={f.veg} onClick={() => setF({ ...f, veg: !f.veg })}>
        Pure veg
      </ToggleChip>
      <ToggleChip on={f.late} onClick={() => setF({ ...f, late: !f.late })}>
        Late night
      </ToggleChip>
      <ToggleChip on={f.gems} onClick={() => setF({ ...f, gems: !f.gems })}>
        Hidden gems
      </ToggleChip>
      {SPEND_BUCKETS.map((b) => (
        <ToggleChip key={b.id} on={f.spend.includes(b.id)} onClick={() => setF({ ...f, spend: toggleIn(f.spend, b.id) })}>
          {b.label}
        </ToggleChip>
      ))}
    </div>
  );

  const active = results.find((s) => s.spot.id === activeId);

  return (
    <div>
      <RevealText key={city} text={`Explore ${cityName(city)}`} className="font-display text-[38px] leading-none md:text-[52px]" />
      <p className="mt-2 text-[15px] text-ink-soft">
        {all.length} spots, from street carts to fine dining. Sorted by what people actually say.
      </p>

      <div className="relative mt-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={19} />
        <input
          value={q}
          autoFocus={params.get("focus") === "1"}
          onChange={(e) => setQ(e.target.value)}
          placeholder='Search spots, areas or dishes, like "dosa"'
          aria-label="Search spots and dishes"
          className="h-12 w-full rounded-2xl bg-card pl-11 pr-10 text-[16px] ring-1 ring-inset ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-gold"
        />
        {q && (
          <button onClick={() => setQ("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-blush" aria-label="Clear search">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="relative mt-3 flex items-center gap-2">
        <button
          onClick={() => setSheet(true)}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-card px-4 text-[14px] font-bold ring-1 ring-inset ring-line hover:bg-blush"
        >
          <SlidersHorizontal size={16} /> Filters
          {chips.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-musttry px-1 text-[11px] text-on-gold">{chips.length}</span>}
        </button>
        <SortMenu options={SORTS} value={sort} onChange={setSort} />
        <div className="ml-auto inline-flex shrink-0 rounded-full bg-card p-1 ring-1 ring-inset ring-line" role="tablist" aria-label="View">
          {(
            [
              ["grid", LayoutGrid, "Grid"],
              ["map", MapIcon, "Map"],
            ] as const
          ).map(([v, Icon, l]) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-bold transition-colors ${view === v ? "text-paper" : "text-ink-soft hover:text-ink"}`}
            >
              {view === v && (
                <motion.span layoutId="explore-view" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 480, damping: 26 }} />
              )}
              <Icon size={15} className="relative" /> <span className="relative hidden sm:inline">{l}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">{quick}</div>

      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {chips.map((c) => (
            <motion.button
              key={c.label}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.9 }}
              onClick={c.clear}
              className="group inline-flex items-center gap-1 rounded-full bg-musttry/12 px-3 py-1 text-[13px] font-bold text-musttry-ink"
            >
              {c.label} <X size={13} className="transition-transform group-hover:rotate-90" />
            </motion.button>
          ))}
          <button
            onClick={() => setF({ spend: [], veg: false, nonveg: false, types: [], cuisines: [], occasions: [], openNow: false, late: false, gems: false })}
            className="px-2 text-[13px] font-semibold text-muted underline"
          >
            Clear all
          </button>
        </div>
      )}

      {dishes.length > 0 && (
        <section className="mt-7">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="font-display text-[24px] leading-none">Dishes matching &ldquo;{q}&rdquo;</h2>
            <Link href={`/dish?q=${encodeURIComponent(q)}`} className="shrink-0 text-[14px] font-bold text-musttry hover:underline">
              Full ranking
            </Link>
          </div>
          <div className="grid gap-2.5 md:grid-cols-2">
            {dishes.slice(0, 4).map(({ spot, dish }) => {
              const v = topVerdict(dish.votes);
              return (
                <Link key={dish.id} href={spotHref(spot.id)} className="flex items-center gap-3 rounded-2xl bg-card p-2.5 pr-4 ring-1 ring-line hover:bg-blush/40">
                  <SpotPhoto spot={spot} width={160} className="h-12 w-12 shrink-0 rounded-xl" emojiSize="text-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15.5px] font-bold">{dish.name}</p>
                    <p className="truncate text-[12.5px] text-muted">
                      {spot.name} · {Math.round(dish.loved * 100)}% loved · {totalVotes(dish.votes)} votes
                    </p>
                  </div>
                  {v && <VerdictChip verdict={v} size="sm" />}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <p className="tnum mt-7 text-[14px] font-semibold text-muted">
        <motion.span key={results.length} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block">
          {results.length}
        </motion.span>{" "}
        {results.length === 1 ? "spot" : "spots"}
      </p>

      {view === "grid" ? (
        results.length ? (
          <div className="mt-3 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {/* Cards glide to their new places when the sort or filters change */}
            <AnimatePresence mode="popLayout" initial={false}>
              {results.map((s, i) => (
                <motion.div
                  key={s.spot.id}
                  layout="position"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 30, delay: Math.min(i, 12) * 0.025 }}
                  className="[&>a]:w-auto"
                >
                  <SpotPoster s={s} morph />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="mt-3">
            <EmptyState title="Nothing matches all of that">
              Try removing a filter, or{" "}
              <Link href="/add-spot" className="font-semibold text-musttry underline">
                add a spot that&apos;s missing
              </Link>
              .
            </EmptyState>
          </div>
        )
      ) : (
        <div className="relative mt-3 h-[64dvh] overflow-hidden rounded-[24px] ring-1 ring-line">
          <SpotMapLoader
            key={city}
            center={getCity(city).center}
            zoom={getCity(city).zoom}
            pins={results.map((s) => ({ id: s.spot.id, lat: s.spot.lat, lng: s.spot.lng, verdict: topVerdict(s.votes), emoji: s.spot.cover.emoji }))}
            activeId={activeId}
            onSelect={setActiveId}
            className="h-full w-full"
          />
          <ul className="absolute left-3 top-3 z-[500] flex flex-wrap gap-x-3 gap-y-1 rounded-full bg-card/95 px-3 py-1.5 text-[12px] font-semibold shadow" aria-label="Pin colours">
            {[...VERDICTS].reverse().map((v) => (
              <li key={v} className="inline-flex items-center gap-1">
                <span className={`h-2.5 w-2.5 rounded-full ${VERDICT_STYLE[v].dot}`} />
                {VERDICT_LABEL[v]}
              </li>
            ))}
          </ul>
          {active && (
            <div className="absolute inset-x-3 bottom-3 z-[500] mx-auto max-w-md animate-rise">
              <Link href={spotHref(active.spot.id)} className="relative flex gap-3 rounded-[22px] bg-card p-3 shadow-[0_20px_40px_-20px_rgba(46,15,31,0.6)] ring-1 ring-line">
                <SpotPhoto spot={active.spot} width={200} className="h-20 w-20 shrink-0 rounded-2xl" emojiSize="text-4xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[16px] font-bold">{active.spot.name}</p>
                  <p className="truncate text-[12.5px] text-muted">
                    {active.spot.area} · {priceLevel(active.spot.price)} · ~{rupees(active.spot.avgSpend)}
                  </p>
                  <div className="mt-1.5">
                    <VerdictSplitText votes={active.votes} />
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold text-musttry">Open spot</p>
                </div>
              </Link>
              <button onClick={() => setActiveId(null)} className="absolute right-2 top-2 rounded-full bg-card p-1 text-muted" aria-label="Close">
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {sheet && (
        <Sheet title="Filters" sub={`${results.length} spots match`} onClose={() => setSheet(false)} wide>
          <div className="space-y-5">
            <FilterGroup label="Cost for one person">
              {SPEND_BUCKETS.map((b) => (
                <button key={b.id} onClick={() => setF({ ...f, spend: toggleIn(f.spend, b.id) })} className={chip(f.spend.includes(b.id))}>
                  {b.label}
                </button>
              ))}
            </FilterGroup>
            <FilterGroup label="Food">
              <button onClick={() => setF({ ...f, veg: !f.veg, nonveg: false })} className={chip(f.veg)}>
                Pure veg
              </button>
              <button onClick={() => setF({ ...f, nonveg: !f.nonveg, veg: false })} className={chip(f.nonveg)}>
                Serves non-veg
              </button>
            </FilterGroup>
            <FilterGroup label="Type of place">
              {(Object.keys(TYPE_LABEL) as SpotType[]).map((t) => (
                <button key={t} onClick={() => setF({ ...f, types: toggleIn(f.types, t) })} className={chip(f.types.includes(t))}>
                  {TYPE_LABEL[t]}
                </button>
              ))}
            </FilterGroup>
            <FilterGroup label="Cuisine">
              {cuisines.map((c) => (
                <button key={c} onClick={() => setF({ ...f, cuisines: toggleIn(f.cuisines, c) })} className={chip(f.cuisines.includes(c))}>
                  {c}
                </button>
              ))}
            </FilterGroup>
            <FilterGroup label="Occasion">
              {occasions.map((o) => (
                <button key={o} onClick={() => setF({ ...f, occasions: toggleIn(f.occasions, o) })} className={chip(f.occasions.includes(o))}>
                  {o}
                </button>
              ))}
            </FilterGroup>
            <FilterGroup label="Timing">
              <button onClick={() => setF({ ...f, openNow: !f.openNow })} className={chip(f.openNow)}>
                Open now
              </button>
              <button onClick={() => setF({ ...f, late: !f.late })} className={chip(f.late)}>
                Late night
              </button>
            </FilterGroup>
            <button onClick={() => setSheet(false)} className="sticky bottom-0 h-12 w-full rounded-2xl bg-ink text-[15px] font-bold text-paper">
              Show {results.length} spots
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[14px] font-bold">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
