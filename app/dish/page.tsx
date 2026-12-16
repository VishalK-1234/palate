"use client";

import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { CITIES, cityName } from "@/data";
import { dishHits } from "@/lib/selectors";
import { rupees } from "@/lib/format";
import type { CityId } from "@/lib/types";
import { VERDICTS, VERDICT_STYLE, percentages, topVerdict, totalVotes } from "@/lib/verdict";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { spotHref } from "@/components/spot/SpotCard";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { EmptyState } from "@/components/shell/Section";
import { RevealText } from "@/components/motion/RevealText";

export default function DishPage() {
  return (
    <Suspense>
      <DishRanking />
    </Suspense>
  );
}

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function DishRanking() {
  const params = useSearchParams();
  const store = useStore();
  const q = params.get("q") ?? "";
  const city = (params.get("city") as CityId) || store.city;
  const hits = useMemo(() => dishHits(store.data, city, q), [store.data, city, q]);
  const good = hits.filter((h) => h.dish.loved >= 0.5);
  const skip = hits.filter((h) => h.dish.loved < 0.5);

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[14px] font-semibold text-muted">Dish ranking</p>
      <RevealText
        key={`${q}-${city}`}
        text={`Where to get ${titleCase(q)} in ${cityName(city)}`}
        className="mt-1 font-display text-[38px] leading-[1.03] md:text-[54px]"
      />
      <p className="mt-2 text-[15px] text-ink-soft">
        Every {q.toLowerCase()} on Palate in {cityName(city)}, ranked by the share of people who said Get It or Must Try.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {CITIES.map((c) => (
          <Link
            key={c.id}
            href={`/dish?q=${encodeURIComponent(q)}&city=${c.id}`}
            className={`rounded-full px-3.5 py-1.5 text-[14px] font-semibold ring-1 ring-inset ${c.id === city ? "bg-ink text-paper ring-ink" : "bg-card ring-line hover:bg-blush"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {hits.length === 0 ? (
        <div className="mt-8">
          <EmptyState title={`No ${q} logged in ${cityName(city)} yet`}>
            Try another city, or{" "}
            <Link href={`/explore?q=${encodeURIComponent(q)}`} className="font-semibold text-musttry underline">
              search spots instead
            </Link>
            .
          </EmptyState>
        </div>
      ) : (
        <>
          <ol className="mt-7 space-y-2.5">
            {good.map(({ spot, dish }, i) => {
              const v = topVerdict(dish.votes)!;
              const pct = percentages(dish.votes);
              return (
                <li key={dish.id}>
                  <Link href={spotHref(spot.id)} className="flex items-center gap-3.5 rounded-[20px] bg-card p-3 ring-1 ring-line hover:shadow-lift">
                    <span className={`w-8 shrink-0 text-center font-display leading-none ${i === 0 ? "text-[32px] text-musttry" : "text-[22px] text-muted"}`}>{i + 1}</span>
                    <SpotPhoto spot={spot} width={200} className="h-16 w-16 shrink-0 rounded-2xl" emojiSize="text-3xl" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-bold">{dish.name}</p>
                      <p className="truncate text-[13px] text-muted">
                        {spot.name} · {spot.area}
                        {dish.price ? ` · ${rupees(dish.price)}` : ""}
                      </p>
                      <div className="mt-2 flex items-center gap-2.5">
                        <div className="flex h-1.5 w-full max-w-[200px] overflow-hidden rounded-full bg-blush">
                          {VERDICTS.map((x) => (pct[x] ? <span key={x} className={VERDICT_STYLE[x].bar} style={{ width: `${pct[x]}%` }} /> : null))}
                        </div>
                        <span className="shrink-0 text-[12.5px] text-muted">
                          <b className="text-ink">{Math.round(dish.loved * 100)}%</b> loved · {totalVotes(dish.votes)}
                        </span>
                      </div>
                    </div>
                    <span className="hidden shrink-0 sm:block">
                      <VerdictChip verdict={v} size="sm" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>

          {skip.length > 0 && (
            <section className="mt-8 rounded-[22px] bg-skip/10 p-5">
              <h2 className="text-[16px] font-bold text-skip-ink">Where people say skip it</h2>
              <ul className="mt-3 space-y-2">
                {skip.map(({ spot, dish }) => (
                  <li key={dish.id} className="flex items-center justify-between gap-3 text-[14.5px]">
                    <Link href={spotHref(spot.id)} className="min-w-0 truncate hover:underline">
                      {dish.name} at <b>{spot.name}</b>
                    </Link>
                    <span className="shrink-0 text-[12.5px] text-skip-ink">{Math.round(dish.skip * 100)}% Skip or Okay-ish</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
