"use client";

import Link from "next/link";
import { Suspense, ViewTransition, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  BookmarkPlus,
  CircleCheck,
  Clock,
  Hourglass,
  MapPin,
  Navigation,
  PenLine,
  Share2,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  dishStats,
  findSpot,
  isOpenNow,
  listsWithSpot,
  lovedDishes,
  myVerdict,
  occasionOrders,
  reviewLikes,
  reviewsForSpot,
  similarSpots,
  skipDishes,
  spotVotes,
  summarise,
  tastePicks,
  topReviewerPicks,
  verifiedCount,
  whatToOrder,
} from "@/lib/selectors";
import { DIET_LABEL, TYPE_LABEL, hoursLabel, priceLevel, rupees } from "@/lib/format";
import { cityName } from "@/data";
import type { Spot } from "@/lib/types";
import { VerdictMeter } from "@/components/verdict/VerdictMeter";
import { VerdictPicker } from "@/components/verdict/VerdictPicker";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { DishRanking, VegMark } from "@/components/spot/DishRanking";
import { GlideTabs } from "@/components/motion/GlideTabs";
import { RevealText } from "@/components/motion/RevealText";
import { motion, useScroll, useTransform } from "motion/react";
import { LiquidHeart } from "@/components/motion/LiquidHeart";
import { topVerdict } from "@/lib/verdict";
import { ReviewCard } from "@/components/spot/ReviewCard";
import { TastePicks, TopReviewerPicks } from "@/components/spot/TopReviewerPicks";
import { OccasionOrders } from "@/components/spot/OccasionOrders";
import { AddToListSheet } from "@/components/spot/AddToListSheet";
import { PosterRow, SpotPoster } from "@/components/spot/SpotCard";
import { EmptyState, Panel } from "@/components/shell/Section";
import { Sheet } from "@/components/shell/Sheet";
import { LogForm } from "@/components/log/LogForm";
import { SpotMapLoader } from "@/components/map/SpotMapLoader";

export default function SpotPage() {
  return (
    <Suspense>
      <SpotLoader />
    </Suspense>
  );
}

function SpotLoader() {
  const id = useSearchParams().get("id") ?? "";
  const { data } = useStore();
  const spot = findSpot(data, id);
  if (!spot)
    return (
      <div className="mt-10">
        <EmptyState title="We couldn't find that spot">
          <Link href="/explore" className="font-semibold text-musttry underline">
            Explore spots
          </Link>
        </EmptyState>
      </div>
    );
  return <SpotView key={spot.id} spot={spot} />;
}

type Tab = "dishes" | "reviews" | "info";
type ReviewSort = "popular" | "recent" | "friends";

const CHIP = { hidden: { opacity: 0, y: 8, scale: 0.94 }, shown: { opacity: 1, y: 0, scale: 1 } };

function SpotView({ spot }: { spot: Spot }) {
  const store = useStore();
  const { scrollY } = useScroll();
  const backdropY = useTransform(scrollY, [0, 500], [0, 70]);
  const { data } = store;
  const [tab, setTab] = useState<Tab>("dishes");
  const [sort, setSort] = useState<ReviewSort>("popular");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [now] = useState(() => new Date());

  const reviews = useMemo(() => reviewsForSpot(data, spot.id), [data, spot.id]);
  const loggedByMe = reviews.some((r) => r.userId === "me");
  const mine = myVerdict(data, spot.id);
  const votes = spotVotes(spot, reviews, loggedByMe ? null : data.quickVerdicts[spot.id]);
  const stats = dishStats(spot, reviews);
  const loved = lovedDishes(stats).slice(0, 8);
  const skip = skipDishes(stats).slice(0, 3);
  const order = whatToOrder(spot, reviews);
  const priceOf = (name: string) => spot.menu.find((d) => d.name === name)?.price;
  const orderTotal = order ? order.dishes.reduce((sum, n) => sum + (priceOf(n) ?? 0), 0) : 0;
  const open = isOpenNow(spot, now);
  const city = useMemo(() => summarise(data, spot.city), [data, spot.city]);
  const similar = similarSpots(city, spot);
  const lists = listsWithSpot(data, spot.id);
  const pending = spot.checkins !== undefined ? spot.checkins + reviews.filter((r) => r.userId === "me" && r.verified).length : null;

  const shown = reviews
    .filter((r) => (sort === "friends" ? data.follows.includes(r.userId) : true) && (!verifiedOnly || r.verified))
    .sort((a, b) => (sort === "popular" ? reviewLikes(data, b) - reviewLikes(data, a) : 0));

  const been = data.been.includes(spot.id) || loggedByMe;
  const liked = data.likedSpots.includes(spot.id);
  const want = data.wantToTry.includes(spot.id);

  const toggleBtn = (on: boolean, color: string) =>
    `flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[12.5px] font-bold transition-colors duration-300 disabled:cursor-default ${on ? color : "text-muted hover:bg-blush hover:text-ink"}`;
  // The icon pops each time its state flips
  const pop = (on: boolean, node: React.ReactNode) => (
    <motion.span
      key={String(on)}
      initial={{ scale: 0.6, rotate: on ? -18 : 0 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 560, damping: 15 }}
      className="grid place-items-center"
    >
      {node}
    </motion.span>
  );

  const actionPanel = (
    <div className="rounded-[24px] bg-card p-4 ring-1 ring-line">
      <div className="grid grid-cols-3 gap-1">
        <button onClick={() => store.toggleBeen(spot.id)} aria-pressed={been} disabled={loggedByMe} className={toggleBtn(been, "bg-getit/10 text-getit-ink")}>
          {pop(been, <CircleCheck size={24} strokeWidth={2} fill={been ? "currentColor" : "none"} className={been ? "text-getit [&>path]:stroke-white" : ""} />)}
          {been ? "Been here" : "Been?"}
        </button>
        <button onClick={() => store.toggleLikeSpot(spot.id)} aria-pressed={liked} className={toggleBtn(liked, "bg-[#e5484d]/12 text-[#e5484d]")}>
          <LiquidHeart filled={liked} size={26} />
          {liked ? "Liked" : "Like"}
        </button>
        <button onClick={() => store.toggleWant(spot.id)} aria-pressed={want} className={toggleBtn(want, "bg-okay/15 text-okay-ink")}>
          {pop(want, <Bookmark size={24} strokeWidth={2} fill={want ? "currentColor" : "none"} />)}
          Want to try
        </button>
      </div>

      <div className="mt-3 border-t border-line pt-3">
        {loggedByMe ? (
          <p className="flex items-center justify-between gap-2 text-[14px]">
            <span className="text-muted">Your verdict, from your diary</span>
            {mine && <VerdictChip verdict={mine} />}
          </p>
        ) : (
          <>
            <p className="mb-2 text-[13.5px] font-bold">
              {mine ? "Your verdict" : "Been here? Tap your verdict"}
              {mine && (
                <button onClick={() => store.setQuickVerdict(spot.id, null)} className="ml-2 font-semibold text-muted underline">
                  Clear
                </button>
              )}
            </p>
            <VerdictPicker label="Your verdict" value={mine} onChange={(v) => store.setQuickVerdict(spot.id, v)} />
          </>
        )}
      </div>

      <motion.button
        onClick={() => setLogOpen(true)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 500, damping: 26 }}
        className="shine group mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gold text-[15.5px] font-bold text-on-gold shadow-soft transition-shadow hover:shadow-lift"
      >
        <PenLine size={18} className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />{" "}
        {loggedByMe ? "Log another visit" : "Log a visit with dishes"}
      </motion.button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button onClick={() => setListOpen(true)} className="group inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl text-[14px] font-bold ring-1 ring-inset ring-line transition-colors hover:bg-blush">
          <BookmarkPlus size={17} className="transition-transform group-hover:-translate-y-0.5" /> Add to list
        </button>
        <Link href={`/share?id=${spot.id}`} className="group inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl text-[14px] font-bold ring-1 ring-inset ring-line transition-colors hover:bg-blush">
          <Share2 size={17} className="transition-transform group-hover:rotate-12" /> Share card
        </Link>
      </div>
    </div>
  );

  const tabBtn = (t: Tab, label: string) => (
    <button
      role="tab"
      data-tab={t}
      aria-selected={tab === t}
      onClick={() => setTab(t)}
      className={`relative px-1 pb-3 pt-1 text-[16px] font-bold transition-colors ${tab === t ? "text-ink" : "text-muted hover:text-ink"}`}
    >
      {label}
    </button>
  );

  return (
    <div>
      {/* Backdrop */}
      <div className="relative -mx-4 -mt-4 h-52 overflow-hidden md:mx-0 md:mt-0 md:h-[320px] md:rounded-[28px]">
        {/* Parallax: the photo drifts slower than the page and eases in from a slight zoom */}
        <motion.div
          className="absolute inset-x-0 -top-20 h-[calc(100%+5rem)]"
          style={{ y: backdropY }}
          initial={{ scale: 1.12, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <SpotPhoto spot={spot} width={1400} eager className="h-full w-full" emojiSize="text-8xl" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/10 to-transparent" />
      </div>

      {/* Title block */}
      <div className="relative -mt-16 flex items-end gap-4 md:-mt-24 md:gap-6 md:px-6">
        <ViewTransition name={`spot-photo-${spot.id}`}>
          <SpotPhoto
            spot={spot}
            width={500}
            eager
            className="aspect-[4/5] w-28 shrink-0 rounded-[20px] shadow-lift ring-4 ring-paper md:w-44"
            emojiSize="text-5xl"
          />
        </ViewTransition>
        <div className="min-w-0 pb-1">
          <div className="flex flex-wrap gap-1.5">
            {spot.communityAdded && <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-paper">Community-added</span>}
            {pending !== null && pending < 3 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-okay/25 px-2.5 py-0.5 text-[11.5px] font-bold text-okay-ink">
                <Hourglass size={12} /> Pending confirmation: needs 3 check-ins ({pending}/3)
              </span>
            )}
          </div>
          <RevealText key={spot.id} text={spot.name} delay={0.15} className="mt-1.5 font-display text-[32px] leading-[1.02] md:text-[52px]" />
          <p className="mt-1.5 text-[15px] text-ink-soft md:text-[16px]">
            {spot.area}, {cityName(spot.city)} · {TYPE_LABEL[spot.type]}
            {spot.cuisines.length ? ` · ${spot.cuisines.join(", ")}` : ""}
          </p>
        </div>
      </div>

      <motion.ul
        className="mt-4 flex flex-wrap gap-2 text-[13.5px] font-semibold md:px-6"
        initial="hidden"
        animate="shown"
        variants={{ shown: { transition: { staggerChildren: 0.05, delayChildren: 0.35 } } }}
      >
        <motion.li variants={CHIP} className="rounded-full bg-card px-3 py-1 ring-1 ring-inset ring-line">{priceLevel(spot.price)}</motion.li>
        <motion.li variants={CHIP} className="rounded-full bg-card px-3 py-1 ring-1 ring-inset ring-line">{DIET_LABEL[spot.diet]}</motion.li>
        <motion.li variants={CHIP} className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 ring-1 ring-inset ring-line">
          <Wallet size={14} /> {rupees(spot.avgSpend)} for one
        </motion.li>
        <motion.li variants={CHIP} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ring-inset ${open ? "bg-getit/10 text-getit-ink ring-getit/30" : "bg-card text-muted ring-line"}`}>
          <Clock size={14} /> {open ? "Open now" : "Closed now"} · {hoursLabel(spot.hours.open, spot.hours.close)}
        </motion.li>
        <motion.li variants={CHIP} className="inline-flex items-center gap-1.5 rounded-full bg-getit/10 px-3 py-1 text-getit-ink ring-1 ring-inset ring-getit/30">
          <BadgeCheck size={14} /> {verifiedCount(spot, reviews).toLocaleString("en-IN")} verified visits
        </motion.li>
      </motion.ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-8">
        <div className="min-w-0 space-y-6">
          <div className="lg:hidden">{actionPanel}</div>

          <p className="flex gap-2.5 rounded-2xl bg-gradient-to-r from-musttry/10 to-transparent p-4 text-[15.5px] leading-relaxed">
            <Sparkles size={18} className="mt-1 shrink-0 text-musttry" />
            <span>
              <b className="font-bold text-musttry-ink">AI summary </b>
              {spot.aiSummary}
            </span>
          </p>

          <div className="grid gap-4 md:grid-cols-[1.25fr_1fr]">
            <Panel>
              <h2 className="mb-4 text-[17px] font-bold">The verdict</h2>
              <VerdictMeter votes={votes} />
            </Panel>
            <div className="grain relative flex flex-col overflow-hidden rounded-[24px] bg-gold p-5 text-on-gold md:p-6">
              <h2 className="text-[17px] font-bold">What to order</h2>
              {order ? (
                <>
                  <p className="mt-3 font-display text-[28px] leading-[1.08]">{order.dishes.join(" + ")}</p>
                  {orderTotal > 0 && (
                    <p className="mt-2 text-[15px] font-semibold opacity-85">
                      {order.dishes.map((n) => rupees(priceOf(n) ?? 0)).join(" + ")}
                      {order.dishes.length > 1 && ` = ${rupees(orderTotal)}`}
                    </p>
                  )}
                  <p className="mt-2 text-[13px] opacity-70">
                    {order.mustTry.toLocaleString("en-IN")} Must Try votes for {order.dishes[0]}
                  </p>
                  {skip[0] && (
                    <p className="mt-auto pt-4 text-[13.5px] opacity-80">
                      Skip: <b>{skip[0].name}</b>
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-3 text-[14px] opacity-70">No orders logged yet. Be the first.</p>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div>
            <GlideTabs active={tab} variant="underline" pillClassName="bg-gold" className="border-b border-line">
              <div role="tablist" className="flex gap-6">
                {tabBtn("dishes", "Dishes")}
                {tabBtn("reviews", `Reviews ${reviews.length}`)}
                {tabBtn("info", "Info")}
              </div>
            </GlideTabs>

            <div className="pt-5">
              {tab === "dishes" && (
                <div className="space-y-6">
                  {loved.length ? (
                    <DishRanking loved={loved} skip={skip} city={spot.city} />
                  ) : (
                    <p className="text-[14px] text-muted">No dish verdicts yet. Log a visit and rate what you ordered.</p>
                  )}
                  {stats.length > 0 && (
                    <div>
                      <h3 className="text-[16px] font-bold">Full menu</h3>
                      <p className="mb-3 text-[13px] text-muted">Prices and how each dish is rated</p>
                      <ul className="divide-y divide-line rounded-[20px] bg-card ring-1 ring-line">
                        {stats.map((d) => {
                          const top = topVerdict(d.votes);
                          return (
                            <li key={d.id} className="flex items-center gap-3 px-4 py-3">
                              <VegMark veg={d.veg} />
                              <Link
                                href={`/dish?q=${encodeURIComponent(d.name)}&city=${spot.city}`}
                                className="min-w-0 flex-1 truncate text-[15px] font-semibold hover:text-musttry hover:underline"
                              >
                                {d.name}
                              </Link>
                              {top && (
                                <span className="hidden sm:inline">
                                  <VerdictChip verdict={top} size="sm" />
                                </span>
                              )}
                              <span className="w-[78px] shrink-0 whitespace-nowrap text-right text-[13px] text-muted">{Math.round(d.loved * 100)}% loved</span>
                              <span className="w-16 shrink-0 text-right text-[15px] font-bold">{d.price !== undefined ? rupees(d.price) : "–"}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  <div>
                    <h3 className="mb-3 text-[16px] font-bold">Order by occasion</h3>
                    <OccasionOrders orders={occasionOrders(spot, reviews)} />
                  </div>
                </div>
              )}

              {tab === "reviews" && (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(["popular", "recent", "friends"] as ReviewSort[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => setSort(s)}
                        aria-pressed={sort === s}
                        className={`h-9 rounded-full px-3.5 text-[13.5px] font-bold capitalize ring-1 ring-inset ${sort === s ? "bg-ink text-paper ring-ink" : "bg-card ring-line hover:bg-blush"}`}
                      >
                        {s === "friends" ? "From friends" : s}
                      </button>
                    ))}
                    <button
                      onClick={() => setVerifiedOnly((v) => !v)}
                      aria-pressed={verifiedOnly}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-bold ring-1 ring-inset ${verifiedOnly ? "bg-getit text-white ring-getit" : "bg-card ring-line"}`}
                    >
                      <BadgeCheck size={15} /> Verified only
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {shown.length ? (
                      (showAll ? shown : shown.slice(0, 5)).map((r) => <ReviewCard key={r.id} review={r} spot={spot} />)
                    ) : (
                      <EmptyState title={sort === "friends" ? "None of the people you follow have reviewed this yet" : "No reviews match"} />
                    )}
                    {!showAll && shown.length > 5 && (
                      <button onClick={() => setShowAll(true)} className="h-12 w-full rounded-2xl bg-card text-[15px] font-bold ring-1 ring-inset ring-line hover:bg-blush">
                        Show all {shown.length} reviews
                      </button>
                    )}
                  </div>
                </div>
              )}

              {tab === "info" && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-4 text-[15px]">
                    <p className="flex gap-2.5">
                      <MapPin size={18} className="mt-0.5 shrink-0 text-musttry" />
                      <span>
                        {spot.address}, {cityName(spot.city)}
                      </span>
                    </p>
                    <p className="flex gap-2.5">
                      <Clock size={18} className="mt-0.5 shrink-0 text-musttry" />
                      <span>
                        Every day, {hoursLabel(spot.hours.open, spot.hours.close)}
                        <span className={`ml-2 font-bold ${open ? "text-getit-ink" : "text-muted"}`}>{open ? "Open now" : "Closed now"}</span>
                      </span>
                    </p>
                    <p className="flex gap-2.5">
                      <Wallet size={18} className="mt-0.5 shrink-0 text-musttry" />
                      <span>
                        About {rupees(spot.avgSpend)} per person ({priceLevel(spot.price)}) · {DIET_LABEL[spot.diet]}
                      </span>
                    </p>
                    <a
                      href={`https://www.openstreetmap.org/directions?to=${spot.lat}%2C${spot.lng}#map=16/${spot.lat}/${spot.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-2xl bg-ink px-4 text-[14.5px] font-bold text-paper"
                    >
                      <Navigation size={17} /> Get directions
                    </a>
                    <p className="text-[12.5px] text-muted">Fictional spot: the pin is placed in a real area for the demo.</p>
                  </div>
                  <div className="h-64 overflow-hidden rounded-[20px] ring-1 ring-line">
                    <SpotMapLoader
                      center={[spot.lat, spot.lng]}
                      zoom={15}
                      pins={[{ id: spot.id, lat: spot.lat, lng: spot.lng, verdict: null, emoji: spot.cover.emoji }]}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <Panel>
            <h2 className="text-[17px] font-bold">Top reviewers&apos; picks</h2>
            <p className="mb-4 text-[13px] text-muted">Regulars with the highest credibility, and exactly what they order</p>
            <TopReviewerPicks picks={topReviewerPicks(spot, reviews)} />
          </Panel>

          <div className={`grid gap-4 ${lists.length > 0 ? "md:grid-cols-2" : ""}`}>
            <Panel>
              <h2 className="text-[17px] font-bold">People with your taste</h2>
              <p className="mb-4 text-[13px] text-muted">They rate the places you rate the same way</p>
              <TastePicks picks={tastePicks(data, reviews)} />
            </Panel>
            {lists.length > 0 && (
              <Panel>
                <h2 className="mb-3 text-[17px] font-bold">In lists</h2>
                <ul className="space-y-2">
                  {lists.map((l) => (
                    <li key={l.id}>
                      <Link
                        href={`/list?id=${l.id}`}
                        className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-[14.5px] font-semibold ring-1 ring-inset ring-line transition-colors hover:bg-blush"
                      >
                        {l.title}
                        <ArrowRight size={16} className="-translate-x-1 text-muted opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </div>
        </div>

        {/* Only the action panel lives here, so the sticky panel never slides over other content */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">{actionPanel}</div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-[26px] leading-none">Similar spots in {cityName(spot.city)}</h2>
          <PosterRow cols={6}>
            {similar.map((s) => (
              <SpotPoster key={s.spot.id} s={s} size="sm" />
            ))}
          </PosterRow>
        </section>
      )}

      {logOpen && (
        <Sheet title="Log a visit" sub={spot.name} onClose={() => setLogOpen(false)} wide>
          <LogForm spot={spot} onDone={() => setLogOpen(false)} />
        </Sheet>
      )}
      {listOpen && <AddToListSheet spot={spot} onClose={() => setListOpen(false)} />}
    </div>
  );
}
