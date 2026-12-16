"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { LISTS, cityName, getUser } from "@/data";
import { findSpot, friendsActivity, hiddenGems, mustTryNear, popularReviews, reviewsForSpot, summarise, trending, whatToOrder } from "@/lib/selectors";
import { SHORTCUTS } from "@/lib/shortcuts";
import { Section } from "@/components/shell/Section";
import { PosterRow, SpotPoster } from "@/components/spot/SpotCard";
import { ReviewCard } from "@/components/spot/ReviewCard";
import { ListCard } from "@/components/list/ListCard";
import { Avatar } from "@/components/user/Avatar";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { RevealText } from "@/components/motion/RevealText";
import { TiltCard } from "@/components/motion/TiltCard";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { VerdictMeter } from "@/components/verdict/VerdictMeter";
import { motion } from "motion/react";


export default function HomePage() {
  const { data, city, dismissIntro, me } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const all = useMemo(() => summarise(data, city), [data, city]);
  const byId = useMemo(() => new Map(all.map((s) => [s.spot.id, s])), [all]);

  // Spotlight: the city's highest Must Try share among well-reviewed spots, with what regulars order there
  const pick = useMemo(() => {
    const s = mustTryNear(all, 1)[0];
    if (!s) return null;
    return { s, order: whatToOrder(s.spot, reviewsForSpot(data, s.spot.id)) };
  }, [all, data]);

  // New from friends: their latest verdict per spot, in this city first
  const friendItems = useMemo(() => {
    const seen = new Set<string>();
    return friendsActivity(data, 200)
      .filter((r) => byId.has(r.spotId) && !seen.has(r.spotId) && seen.add(r.spotId))
      .slice(0, 10);
  }, [data, byId]);

  const cityLists = [...data.lists, ...LISTS].filter((l) => l.city === city && l.items.length > 0);

  return (
    <div>
      <section className="grid items-center gap-8 pt-2 md:pt-0 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="min-w-0">
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-[15px] text-muted">
          Welcome back, {me.name.split(" ")[0]}.
        </motion.p>
        <RevealText
          key={city}
          text={`Here's what ${cityName(city)} is eating, and what to order.`}
          className="mt-1 max-w-3xl font-display text-[38px] leading-[1.03] md:text-[56px]"
        />

        <form
          className="relative mt-5 max-w-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/explore?q=${encodeURIComponent(q)}`);
          }}
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={19} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Search a spot or a dish, like "butter chicken"'
            aria-label="Search spots and dishes"
            className="h-13 w-full rounded-2xl bg-card pl-11 pr-24 text-[16px] ring-1 ring-inset ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <button type="submit" className="shine absolute right-2 top-1/2 h-9 -translate-y-1/2 rounded-xl bg-gold px-4 text-[14px] font-bold text-on-gold">
            Search
          </button>
        </form>

        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {SHORTCUTS.map((c, i) => (
            <motion.span
              key={c.label}
              className="shrink-0"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.04, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Link
                href={c.href}
                className="group inline-flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-[14px] font-semibold ring-1 ring-inset ring-line transition-colors hover:bg-blush"
              >
                <span aria-hidden className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-14deg] group-hover:scale-125">
                  {c.emoji}
                </span>{" "}
                {c.label}
              </Link>
            </motion.span>
          ))}
        </div>
        </div>

        {pick && (
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.25 }}
          >
            <TiltCard className="rounded-[28px]">
              <Link href={`/spot?id=${pick.s.spot.id}`} className="group block overflow-hidden rounded-[28px] bg-card ring-1 ring-line shadow-lift">
                <div className="relative h-52">
                  <SpotPhoto
                    spot={pick.s.spot}
                    width={800}
                    eager
                    className="h-full w-full [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[12.5px] font-bold text-on-gold shadow-soft">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-on-gold/60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-on-gold" />
                    </span>
                    Top Must Try in {cityName(city)}
                  </span>
                  <p className="absolute inset-x-4 bottom-3 font-display text-[28px] leading-[1.02] text-white">{pick.s.spot.name}</p>
                </div>
                <div className="p-4">
                  <p className="text-[13px] text-muted">
                    {pick.s.spot.area} · {pick.s.pct.musttry}% Must Try
                  </p>
                  <div className="mt-2.5">
                    <VerdictMeter votes={pick.s.votes} variant="compact" />
                  </div>
                  {pick.order && (
                    <p className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-gold/12 px-3.5 py-2.5 text-[14px]">
                      <span className="min-w-0">
                        <span className="block text-[12px] font-semibold text-musttry-ink">What regulars order</span>
                        <span className="block truncate font-bold">{pick.order.dishes.join(" + ")}</span>
                      </span>
                      <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" />
                    </p>
                  )}
                </div>
              </Link>
            </TiltCard>
          </motion.div>
        )}
      </section>

      {!data.introDismissed && (
        <section className="relative mt-7 overflow-hidden rounded-[26px] bg-card p-5 ring-1 ring-line md:p-6">
          <button onClick={dismissIntro} className="absolute right-3 top-3 rounded-full p-1.5 text-muted hover:bg-blush" aria-label="Dismiss">
            <X size={18} />
          </button>
          <h2 className="text-[18px] font-bold">How verdicts work</h2>
          <p className="mt-1 max-w-xl text-[14.5px] text-ink-soft">
            Every spot and every dish gets one of four verdicts. Spot pages show the exact split instead of a star average.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["skip", "Not worth it. Don't bother."],
                ["okayish", "Fine if you're nearby. Not a trip."],
                ["getit", "Good. Order it with confidence."],
                ["musttry", "Go out of your way for this."],
              ] as const
            ).map(([v, line]) => (
              <li key={v} className="rounded-2xl bg-blush/70 p-3 transition-[translate,background-color] duration-300 hover:-translate-y-1 hover:bg-blush">
                <VerdictChip verdict={v} solid />
                <p className="mt-2 text-[13.5px] text-ink-soft">{line}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {friendItems.length > 0 && (
        <Section
          title="New from friends"
          sub="The latest verdicts from people you follow"
          action={<SeeAll href="/friends" />}
        >
          <PosterRow>
            {friendItems.map((r) => {
              const s = byId.get(r.spotId)!;
              const u = getUser(r.userId)!;
              return (
                <SpotPoster
                  key={r.id}
                  s={s}
                  overlay={
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 py-0.5 pl-0.5 pr-2.5 text-[12px] font-bold shadow">
                      <Avatar user={u} size={22} /> {u.name.split(" ")[0]}
                    </span>
                  }
                  footer={
                    <div className="mt-1.5">
                      <VerdictChip verdict={r.verdict} size="sm" />
                    </div>
                  }
                />
              );
            })}
          </PosterRow>
        </Section>
      )}

      <Section title="Popular this week" sub={`Most visits logged in ${cityName(city)} lately`} action={<SeeAll href="/explore?sort=trending" />}>
        <PosterRow>
          {trending(all).map((s) => (
            <SpotPoster key={s.spot.id} s={s} />
          ))}
        </PosterRow>
      </Section>

      <Section title="Must Try" sub="The highest share of Must Try verdicts in the city" action={<SeeAll href="/explore?sort=musttry" />}>
        <PosterRow>
          {mustTryNear(all).map((s) => (
            <SpotPoster key={s.spot.id} s={s} />
          ))}
        </PosterRow>
      </Section>

      <Section title="Hidden gems" sub="Loved by the few who found them. Under 500 verdicts so far." action={<SeeAll href="/explore?gems=1" />}>
        <PosterRow>
          {hiddenGems(all).slice(0, 10).map((s) => (
            <SpotPoster
              key={s.spot.id}
              s={s}
              overlay={
                s.spot.communityAdded ? (
                  <span className="rounded-full bg-ink/85 px-2 py-0.5 text-[11px] font-bold text-paper">Community-added</span>
                ) : undefined
              }
            />
          ))}
        </PosterRow>
      </Section>

      <Section title="Popular reviews this week" sub="The reviews people found most useful">
        <div className="grid gap-3 md:grid-cols-2">
          {popularReviews(data, city).map((r) => (
            <ReviewCard key={r.id} review={r} spot={findSpot(data, r.spotId)} showSpot />
          ))}
        </div>
      </Section>

      {cityLists.length > 0 && (
        <Section title="Lists" sub="Ranked by regulars, with what to order at each" action={<SeeAll href="/lists" />}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cityLists.slice(0, 3).map((l) => (
              <ListCard key={l.id} list={l} />
            ))}
          </div>
        </Section>
      )}

      <section className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[24px] bg-card p-5 ring-1 ring-line sm:flex-row sm:items-center md:p-6">
        <div>
          <h2 className="text-[18px] font-bold">Know a spot that&apos;s missing?</h2>
          <p className="mt-0.5 text-[14.5px] text-muted">Street carts count. It&apos;s confirmed after 3 people check in.</p>
        </div>
        <Link href="/add-spot" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[14.5px] font-bold text-paper">
          <Plus size={17} /> Add a spot
        </Link>
      </section>
    </div>
  );
}

function SeeAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-[14px] font-bold text-musttry hover:underline">
      See all <ArrowRight size={15} />
    </Link>
  );
}
