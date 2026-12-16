"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { cityName } from "@/data";
import { findSpot, rankScore, searchSpots, summarise } from "@/lib/selectors";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { LogForm } from "@/components/log/LogForm";
import { RevealText } from "@/components/motion/RevealText";

export default function LogPage() {
  return (
    <Suspense>
      <LogFlow />
    </Suspense>
  );
}

function LogFlow() {
  const params = useSearchParams();
  const { data, city } = useStore();
  const [spotId, setSpotId] = useState(params.get("spot") ?? "");
  const [q, setQ] = useState("");
  const spot = spotId ? findSpot(data, spotId) : undefined;
  const all = useMemo(() => summarise(data, city), [data, city]);
  const results = useMemo(() => searchSpots(all, q).sort((a, b) => rankScore(b) - rankScore(a)).slice(0, 12), [all, q]);

  return (
    <div className="mx-auto max-w-2xl">
      <RevealText text="Log a visit" className="font-display text-[40px] leading-none md:text-[52px]" />

      {!spot ? (
        <>
          <p className="mt-2 text-[15px] text-ink-soft">Where did you eat? Pick a spot in {cityName(city)}.</p>
          <div className="relative mt-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={19} />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search spots or areas"
              aria-label="Search spots"
              className="h-12 w-full rounded-2xl bg-card pl-11 pr-4 text-[16px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <ul className="mt-4 space-y-2">
            {results.map(({ spot: s }) => (
              <li key={s.id}>
                <button onClick={() => setSpotId(s.id)} className="flex w-full items-center gap-3 rounded-2xl bg-card p-2.5 text-left ring-1 ring-line hover:bg-blush/40">
                  <SpotPhoto spot={s} width={160} className="h-12 w-12 shrink-0 rounded-xl" emojiSize="text-xl" />
                  <span className="min-w-0">
                    <span className="block truncate text-[15.5px] font-bold">{s.name}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {s.area} · {s.cuisines.slice(0, 2).join(", ")}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-center text-[14px] text-muted">
            Not listed?{" "}
            <Link href="/add-spot" className="font-semibold text-musttry underline">
              Add the spot
            </Link>
          </p>
        </>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-line">
            <SpotPhoto spot={spot} width={200} className="h-14 w-14 shrink-0 rounded-xl" emojiSize="text-2xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[17px] font-bold">{spot.name}</p>
              <p className="truncate text-[13px] text-muted">{spot.area}</p>
            </div>
            <button onClick={() => setSpotId("")} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13.5px] font-semibold text-muted ring-1 ring-line hover:bg-blush">
              <X size={14} /> Change
            </button>
          </div>
          <div className="mt-5 rounded-[24px] bg-card p-5 ring-1 ring-line md:p-6">
            <LogForm key={spot.id} spot={spot} />
          </div>
        </>
      )}
    </div>
  );
}
