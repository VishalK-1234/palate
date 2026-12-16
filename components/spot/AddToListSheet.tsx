"use client";

import { useState } from "react";
import { Bookmark, Check, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Spot } from "@/lib/types";
import { Sheet } from "@/components/shell/Sheet";

export function AddToListSheet({ spot, onClose }: { spot: Spot; onClose: () => void }) {
  const { data, addToList, removeFromList, createList, toggleWant } = useStore();
  const [title, setTitle] = useState("");
  const want = data.wantToTry.includes(spot.id);

  const row = (on: boolean) =>
    `flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left ring-1 ring-inset transition-colors ${
      on ? "bg-getit/10 ring-getit/40" : "ring-line hover:bg-blush/50"
    }`;

  return (
    <Sheet title="Add to a list" sub={spot.name} onClose={onClose}>
      <ul className="space-y-2">
        <li>
          <button onClick={() => toggleWant(spot.id)} className={row(want)}>
            <span className="flex items-center gap-2.5">
              <Bookmark size={18} />
              <span>
                <span className="block text-[15.5px] font-bold">Want to try</span>
                <span className="text-[12.5px] text-muted">{data.wantToTry.length} spots</span>
              </span>
            </span>
            {want ? (
              <span className="inline-flex items-center gap-1 text-[13px] font-bold text-getit-ink">
                <Check size={16} /> Added
              </span>
            ) : (
              <Plus size={18} className="text-muted" />
            )}
          </button>
        </li>
        {data.lists.map((l) => {
          const inList = l.items.some((i) => i.spotId === spot.id);
          return (
            <li key={l.id}>
              <button onClick={() => (inList ? removeFromList(l.id, spot.id) : addToList(l.id, spot.id))} className={row(inList)}>
                <span>
                  <span className="block text-[15.5px] font-bold">{l.title}</span>
                  <span className="text-[12.5px] text-muted">
                    {l.items.length} {l.items.length === 1 ? "spot" : "spots"}
                  </span>
                </span>
                {inList ? (
                  <span className="inline-flex items-center gap-1 text-[13px] font-bold text-getit-ink">
                    <Check size={16} /> Added
                  </span>
                ) : (
                  <Plus size={18} className="text-muted" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          createList(title.trim(), spot.city, spot.id);
          setTitle("");
        }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New list, e.g. Sunday breakfasts"
          aria-label="New list name"
          className="h-11 flex-1 rounded-xl px-3.5 text-[15px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-gold"
        />
        <button type="submit" disabled={!title.trim()} className="h-11 rounded-xl bg-ink px-4 text-[14.5px] font-bold text-paper disabled:opacity-40">
          Create
        </button>
      </form>
    </Sheet>
  );
}
