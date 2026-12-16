"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { LISTS, cityName } from "@/data";
import { ListCard } from "@/components/list/ListCard";
import { Section } from "@/components/shell/Section";
import { RevealText } from "@/components/motion/RevealText";

export default function ListsPage() {
  const { data, city, createList } = useStore();
  const [title, setTitle] = useState("");
  const inCity = LISTS.filter((l) => l.city === city);
  const elsewhere = LISTS.filter((l) => l.city !== city);

  return (
    <div>
      <RevealText text="Lists" className="font-display text-[40px] leading-none md:text-[52px]" />
      <p className="mt-2 text-[15px] text-ink-soft">Ranked spots, with a note on what to order at each.</p>

      <Section title="Your lists">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.lists.map((l) => (
            <ListCard key={l.id} list={l} />
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim()) createList(title.trim(), city);
              setTitle("");
            }}
            className="flex flex-col justify-between gap-3 rounded-[24px] border-2 border-dashed border-line p-4"
          >
            <label htmlFor="newlist" className="text-[15px] font-bold">
              Start a new list
            </label>
            <input
              id="newlist"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rainy day snacks"
              className="h-11 rounded-xl bg-card px-3.5 text-[15px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-gold"
            />
            <button type="submit" disabled={!title.trim()} className="h-11 rounded-xl bg-ink text-[14.5px] font-bold text-paper disabled:opacity-40">
              Create list
            </button>
          </form>
        </div>
      </Section>

      <Section title={`Curated in ${cityName(city)}`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {inCity.map((l) => (
            <ListCard key={l.id} list={l} />
          ))}
        </div>
      </Section>

      <Section title="From other cities">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {elsewhere.map((l) => (
            <ListCard key={l.id} list={l} />
          ))}
        </div>
      </Section>
    </div>
  );
}
