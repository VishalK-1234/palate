"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { getUser } from "@/data";
import { findSpot, listCities } from "@/lib/selectors";
import type { SpotList } from "@/lib/types";
import { SpotPhoto } from "@/components/spot/SpotPhoto";

// Stacked photos, like Letterboxd's overlapping posters on list cards
export function ListCard({ list }: { list: SpotList }) {
  const { data } = useStore();
  const curator = getUser(list.curatorId);
  const spots = list.items.map((i) => findSpot(data, i.spotId)).filter((s) => !!s);
  return (
    <Link
      href={`/list?id=${list.id}`}
      className="group block rounded-[24px] bg-card p-4 ring-1 ring-line transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex">
        {spots.slice(0, 5).map((s, i) => (
          <div key={s.id} className="w-[22%] shrink-0" style={{ marginLeft: i ? "-3%" : 0, zIndex: 10 - i }}>
            <SpotPhoto spot={s} width={200} className="aspect-[4/5] w-full rounded-xl ring-[3px] ring-card" emojiSize="text-xl" />
          </div>
        ))}
        {spots.length === 0 && <div className="aspect-[4/5] w-[22%] rounded-xl border-2 border-dashed border-line" />}
      </div>
      <h3 className="mt-3.5 text-[17px] font-bold leading-snug group-hover:text-musttry">{list.title}</h3>
      <p className="mt-0.5 text-[13px] text-muted">
        {list.items.length} {list.items.length === 1 ? "spot" : "spots"} · {listCities(data, list)}
        {curator && list.curatorId !== "me" ? ` · by ${curator.name}` : ""}
      </p>
    </Link>
  );
}
