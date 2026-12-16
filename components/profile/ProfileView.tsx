"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GlideTabs } from "@/components/motion/GlideTabs";
import { CountUp } from "@/components/motion/CountUp";
import { BadgeCheck, LogOut, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { LISTS, cityName } from "@/data";
import { diaryStats, findSpot, followerCount, reviewsByUser, summarise, tasteMatch } from "@/lib/selectors";
import { COMPANY_LABEL, monthLabel, rupees, shortDate } from "@/lib/format";
import type { User } from "@/lib/types";
import { VERDICT_STYLE } from "@/lib/verdict";
import { Avatar } from "@/components/user/Avatar";
import { CredibilityBadge } from "@/components/user/CredibilityBadge";
import { FollowButton } from "@/components/user/FollowButton";
import { PosterRow, SpotPoster, SpotRow, spotHref } from "@/components/spot/SpotCard";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { ReviewCard } from "@/components/spot/ReviewCard";
import { ListCard } from "@/components/list/ListCard";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { EmptyState } from "@/components/shell/Section";
import { CityPill } from "@/components/shell/AppNav";
import { HoldButton } from "@/components/motion/HoldButton";
import { RevealText } from "@/components/motion/RevealText";

type Tab = "diary" | "reviews" | "want" | "lists" | "likes";

export function ProfileView({ user }: { user: User }) {
  const store = useStore();
  const { data } = store;
  const isMe = user.id === "me";
  const [tab, setTab] = useState<Tab>("diary");
  const [now] = useState(() => new Date());
  const visits = useMemo(() => reviewsByUser(data, user.id), [data, user.id]);
  const stats = diaryStats(data, user.id, now);
  const summaries = useMemo(() => new Map(summarise(data).map((s) => [s.spot.id, s])), [data]);
  const lists = isMe ? data.lists : LISTS.filter((l) => l.curatorId === user.id);
  const following = isMe ? data.follows.length : user.following.length;
  const followers = isMe ? user.followers : followerCount(data, user);
  const match = isMe ? 0 : tasteMatch(data, user.id);

  // Favourites: liked spots for you; Must Try verdicts for others
  const favourites = isMe
    ? data.likedSpots.slice(0, 4)
    : [...new Set(visits.filter((r) => r.verdict === "musttry").map((r) => r.spotId))].slice(0, 4);

  const byMonth = visits.reduce<Record<string, typeof visits>>((acc, v) => {
    (acc[v.date.slice(0, 7)] ??= []).push(v);
    return acc;
  }, {});

  const tabs: [Tab, string][] = [
    ["diary", "Diary"],
    ["reviews", "Reviews"],
    ...(isMe ? ([["want", `Want to try ${data.wantToTry.length}`]] as [Tab, string][]) : []),
    ["lists", "Lists"],
    ...(isMe ? ([["likes", "Likes"]] as [Tab, string][]) : []),
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <header className="flex flex-wrap items-center gap-4">
        <Avatar user={user} size={76} />
        <div className="min-w-0 flex-1">
          <RevealText key={user.id} text={user.name} className="font-display text-[34px] leading-none md:text-[46px]" />
          <p className="mt-1.5 text-[15px] text-ink-soft">{user.bio}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-muted">
            {!isMe && <CredibilityBadge score={user.credibility} size="md" />}
            <span>{cityName(isMe ? store.city : user.city)}</span>
            {!isMe && match > 0 && <span className="font-bold text-musttry-ink">{match}% taste match with you</span>}
          </div>
        </div>
        {!isMe && <FollowButton userId={user.id} />}
      </header>

      <dl className="mt-6 grid grid-cols-5 divide-x divide-line rounded-[22px] bg-card py-3 text-center ring-1 ring-line">
        {[
          ["Visits", stats.visits],
          ["This year", stats.thisYear],
          ["Lists", lists.length],
          ["Following", following],
          ["Followers", followers],
        ].map(([l, v]) => (
          <div key={l as string} className="px-1">
            <dd className="font-display text-[22px] leading-none md:text-[28px]">
              <CountUp value={v as number} />
            </dd>
            <dt className="mt-1 text-[11.5px] font-semibold text-muted md:text-[12.5px]">{l}</dt>
          </div>
        ))}
      </dl>

      {isMe && (
        <p className="mt-3 text-[13.5px] text-muted">
          {stats.mustTry} Must Try verdicts · {rupees(stats.spend)} spent in the last 12 months
          {stats.cuisines.length > 0 && ` · mostly ${stats.cuisines.slice(0, 2).join(" and ")}`}
        </p>
      )}

      <section className="mt-8">
        <h2 className="mb-3 text-[16px] font-bold">{isMe ? "Favourite spots" : "Their Must Trys"}</h2>
        {favourites.length ? (
          <div className="grid grid-cols-4 gap-3">
            {favourites.map((id) => {
              const s = summaries.get(id);
              return s ? (
                <Link key={id} href={spotHref(id)} className="block">
                  <SpotPhoto spot={s.spot} width={300} className="aspect-[4/5] rounded-[16px] ring-1 ring-black/5" emojiSize="text-4xl" />
                  <p className="mt-1.5 line-clamp-1 text-[13px] font-bold">{s.spot.name}</p>
                </Link>
              ) : null;
            })}
          </div>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-line px-4 py-5 text-center text-[14px] text-muted">
            {isMe ? "Tap the heart on a spot you love and it shows up here." : "No Must Try verdicts yet."}
          </p>
        )}
      </section>

      {visits.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-[16px] font-bold">Recent visits</h2>
          <PosterRow cols={6}>
            {visits.slice(0, 6).map((r) => {
              const s = summaries.get(r.spotId);
              return s ? (
                <SpotPoster
                  key={r.id}
                  s={s}
                  size="sm"
                  footer={
                    <div className="mt-1.5">
                      <VerdictChip verdict={r.verdict} size="sm" />
                    </div>
                  }
                />
              ) : null;
            })}
          </PosterRow>
        </section>
      )}

      <GlideTabs active={tab} variant="underline" pillClassName="bg-gold" className="mt-9 border-b border-line">
      <div role="tablist" className="no-scrollbar flex gap-6 overflow-x-auto">
        {tabs.map(([t, l]) => (
          <button
            key={t}
            role="tab"
            data-tab={t}
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`relative shrink-0 pb-3 text-[16px] font-bold ${tab === t ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            {l}
          </button>
        ))}
      </div>
      </GlideTabs>

      <div className="pt-5">
        {tab === "diary" &&
          (visits.length ? (
            <div className="space-y-7">
              {Object.entries(byMonth).map(([month, items]) => (
                <section key={month}>
                  <h3 className="mb-2.5 text-[14px] font-bold text-muted">{monthLabel(month + "-01")}</h3>
                  <ol className="divide-y divide-line rounded-[22px] bg-card ring-1 ring-line">
                    {items.map((v) => {
                      const spot = findSpot(data, v.spotId);
                      if (!spot) return null;
                      return (
                        <li key={v.id}>
                          <Link href={spotHref(spot.id)} className="flex items-center gap-3.5 p-3.5 hover:bg-blush/30">
                            <span className="w-8 shrink-0 text-center font-display text-[24px] leading-none text-muted">{Number(v.date.slice(8))}</span>
                            <SpotPhoto spot={spot} width={160} className="h-14 w-12 shrink-0 rounded-xl" emojiSize="text-2xl" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[15.5px] font-bold">{spot.name}</p>
                              <p className="truncate text-[12.5px] text-muted">
                                {shortDate(v.date)} · {COMPANY_LABEL[v.company]} · {rupees(v.spendPerPerson)}
                                {v.verified && <BadgeCheck size={13} className="ml-1 inline align-[-2px] text-getit" aria-label="Verified" />}
                              </p>
                              {v.dishes.length > 0 && (
                                <p className="mt-1 flex flex-wrap gap-x-2.5 text-[12.5px]">
                                  {v.dishes.map((d) => (
                                    <span key={d.dishId} className="inline-flex items-center gap-1">
                                      <span className={`h-1.5 w-1.5 rounded-full ${VERDICT_STYLE[d.verdict].dot}`} />
                                      {d.name}
                                    </span>
                                  ))}
                                </p>
                              )}
                            </div>
                            <VerdictChip verdict={v.verdict} size="sm" />
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState title="No visits logged yet">
              {isMe && (
                <Link href="/log" className="font-semibold text-musttry underline">
                  Log your first visit
                </Link>
              )}
            </EmptyState>
          ))}

        {tab === "reviews" && (
          <div className="space-y-3">
            {visits.length ? (
              visits.map((r) => <ReviewCard key={r.id} review={r} spot={findSpot(data, r.spotId)} showSpot />)
            ) : (
              <EmptyState title="No reviews yet" />
            )}
          </div>
        )}

        {tab === "want" &&
          (data.wantToTry.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {data.wantToTry.map((id) => {
                const s = summaries.get(id);
                return s ? <SpotRow key={id} s={s} /> : null;
              })}
            </div>
          ) : (
            <EmptyState title="Nothing saved yet">Tap the bookmark on any spot to save it for later.</EmptyState>
          ))}

        {tab === "lists" &&
          (lists.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lists.map((l) => (
                <ListCard key={l.id} list={l} />
              ))}
            </div>
          ) : (
            <EmptyState title="No lists yet">
              {isMe && (
                <Link href="/lists" className="font-semibold text-musttry underline">
                  Start a list
                </Link>
              )}
            </EmptyState>
          ))}

        {tab === "likes" &&
          (data.likedSpots.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {data.likedSpots.map((id) => {
                const s = summaries.get(id);
                return s ? <SpotRow key={id} s={s} /> : null;
              })}
            </div>
          ) : (
            <EmptyState title="No liked spots yet">Tap the heart on a spot you love.</EmptyState>
          ))}
      </div>

      {isMe && (
        <section className="mt-12 rounded-[22px] bg-card p-5 ring-1 ring-line">
          <h2 className="text-[16px] font-bold">Settings</h2>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[14.5px] font-semibold">Home city</p>
              <p className="text-[13px] text-muted">Home, Explore and the map show this city</p>
            </div>
            <CityPill />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            <Link href="/add-spot" className="rounded-full px-4 py-2 text-[14px] font-semibold ring-1 ring-line hover:bg-blush">
              Add a spot
            </Link>
            <HoldButton onConfirm={store.resetDemo} className="rounded-full px-4 py-2 text-[14px] font-semibold text-ink-soft ring-1 ring-line">
              <RotateCcw size={15} /> Hold to reset demo data
            </HoldButton>
            <HoldButton onConfirm={store.logout} tone="neutral" className="rounded-full px-4 py-2 text-[14px] font-semibold text-ink-soft ring-1 ring-line">
              <LogOut size={15} /> Hold to sign out
            </HoldButton>
          </div>
        </section>
      )}
    </div>
  );
}
