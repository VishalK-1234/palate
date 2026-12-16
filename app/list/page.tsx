"use client";

import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { getUser } from "@/data";
import { allLists, listCities, summarise } from "@/lib/selectors";
import { SpotRow } from "@/components/spot/SpotCard";
import { EmptyState } from "@/components/shell/Section";
import { Avatar } from "@/components/user/Avatar";
import { userHref } from "@/components/spot/ReviewCard";
import { HoldButton } from "@/components/motion/HoldButton";
import { RevealText } from "@/components/motion/RevealText";

export default function ListPage() {
  return (
    <Suspense>
      <ListDetail />
    </Suspense>
  );
}

function ListDetail() {
  const id = useSearchParams().get("id") ?? "";
  const { data, removeFromList } = useStore();
  const list = allLists(data).find((l) => l.id === id);
  const summaries = useMemo(() => summarise(data), [data]);

  if (!list)
    return (
      <div className="mt-10">
        <EmptyState title="List not found">
          <Link href="/lists" className="font-semibold text-musttry underline">
            All lists
          </Link>
        </EmptyState>
      </div>
    );

  const mine = list.curatorId === "me";
  const curator = getUser(list.curatorId);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/lists" className="inline-flex items-center gap-1 text-[14px] font-semibold text-muted hover:text-ink">
        <ArrowLeft size={16} /> Lists
      </Link>
      <RevealText key={list.id} text={list.title} className="mt-3 font-display text-[38px] leading-[1.04] md:text-[52px]" />
      {list.description && <p className="mt-2 text-[16px] text-ink-soft">{list.description}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px] text-muted">
        {curator && <Avatar user={curator} size={26} />}
        {mine ? (
          <span>Your list</span>
        ) : curator ? (
          <Link href={userHref(curator.id)} className="font-semibold text-ink hover:underline">
            {curator.name}
          </Link>
        ) : null}
        <span>
          · {list.items.length} {list.items.length === 1 ? "spot" : "spots"} in {listCities(data, list)}
        </span>
      </div>

      <ol className="mt-7 space-y-3">
        {list.items.map((item, i) => {
          const s = summaries.find((x) => x.spot.id === item.spotId);
          if (!s) return null;
          return (
            <li key={item.spotId} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <SpotRow s={s} rank={i + 1} note={item.note || undefined} />
              </div>
              {mine && (
                <HoldButton onConfirm={() => removeFromList(list.id, item.spotId)} duration={800} className="rounded-full p-2.5 text-muted ring-1 ring-line">
                  <Trash2 size={17} aria-label={`Hold to remove ${s.spot.name}`} />
                </HoldButton>
              )}
            </li>
          );
        })}
      </ol>
      {list.items.length === 0 && <EmptyState title="Nothing here yet">Open any spot and tap Add to list.</EmptyState>}
    </div>
  );
}
