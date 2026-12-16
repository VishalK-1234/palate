"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GlideTabs } from "@/components/motion/GlideTabs";
import { BadgeCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { cityName, getUser } from "@/data";
import { dishName, findSpot, friendsActivity, suggestedUsers } from "@/lib/selectors";
import { relativeDate } from "@/lib/format";
import { VERDICT_LABEL, VERDICT_STYLE } from "@/lib/verdict";
import { Avatar } from "@/components/user/Avatar";
import { CredibilityBadge } from "@/components/user/CredibilityBadge";
import { FollowButton } from "@/components/user/FollowButton";
import { SpotPhoto } from "@/components/spot/SpotPhoto";
import { spotHref } from "@/components/spot/SpotCard";
import { LikeButton, userHref } from "@/components/spot/ReviewCard";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { EmptyState } from "@/components/shell/Section";
import { RevealText } from "@/components/motion/RevealText";

export default function FriendsPage() {
  const { data, city } = useStore();
  const [tab, setTab] = useState<"activity" | "people">("activity");
  const items = useMemo(() => friendsActivity(data, 50), [data]);
  const people = suggestedUsers(data, city, 12);

  return (
    <div className="mx-auto max-w-2xl">
      <RevealText text="Friends" className="font-display text-[40px] leading-none md:text-[52px]" />
      <p className="mt-2 text-[15px] text-ink-soft">
        You follow {data.follows.length} {data.follows.length === 1 ? "person" : "people"}.
      </p>

      <GlideTabs active={tab} variant="underline" pillClassName="bg-gold" className="mt-5 border-b border-line">
      <div role="tablist" className="flex gap-6">
        {(
          [
            ["activity", "Activity"],
            ["people", "Find people"],
          ] as const
        ).map(([t, l]) => (
          <button
            key={t}
            role="tab"
            data-tab={t}
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`relative pb-3 text-[16px] font-bold ${tab === t ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            {l}
          </button>
        ))}
      </div>
      </GlideTabs>

      {tab === "activity" ? (
        items.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="Your feed is empty">
              <button onClick={() => setTab("people")} className="font-semibold text-musttry underline">
                Follow a few regulars
              </button>{" "}
              to see what they&apos;re eating.
            </EmptyState>
          </div>
        ) : (
          <ol className="mt-5 space-y-3">
            {items.map((r) => {
              const user = getUser(r.userId)!;
              const spot = findSpot(data, r.spotId);
              if (!spot) return null;
              const ordered = r.recommendedOrder.map((id) => dishName(spot, [r], id)).join(" + ");
              return (
                <li key={r.id} className="rounded-[22px] bg-card p-4 ring-1 ring-line">
                  <div className="flex gap-3">
                    <Link href={userHref(user.id)}>
                      <Avatar user={user} size={40} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-snug">
                        <Link href={userHref(user.id)} className="font-bold hover:underline">
                          {user.name}
                        </Link>{" "}
                        logged a visit to{" "}
                        <Link href={spotHref(spot.id)} className="font-bold hover:underline">
                          {spot.name}
                        </Link>
                        : <span className={`font-bold ${VERDICT_STYLE[r.verdict].text}`}>{VERDICT_LABEL[r.verdict]}</span>
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-muted">
                        {relativeDate(r.date)} · {spot.area}, {cityName(spot.city)}
                        {r.verified && (
                          <span className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-getit-ink">
                            <BadgeCheck size={12} /> verified
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <Link href={spotHref(spot.id)} className="mt-3 flex items-center gap-3 rounded-2xl bg-paper/70 p-2.5">
                    <SpotPhoto spot={spot} width={160} className="h-12 w-12 shrink-0 rounded-xl" emojiSize="text-2xl" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] text-muted">Ordered</p>
                      <p className="truncate text-[15px] font-bold">{ordered || "Didn't rate dishes"}</p>
                    </div>
                    <VerdictChip verdict={r.verdict} size="sm" />
                  </Link>
                  <div className="mt-2 flex items-start justify-between gap-3">
                    <p className="text-[14.5px] text-ink-soft">{r.text}</p>
                    <LikeButton review={r} />
                  </div>
                </li>
              );
            })}
          </ol>
        )
      ) : (
        <>
        <p className="mt-5 text-[14px] text-muted">Trusted regulars in {cityName(city)}, by credibility</p>
        <ul className="mt-3 space-y-2.5">
          {people.map((u) => (
            <li key={u.id}>
              <Link href={userHref(u.id)} className="flex items-center gap-3 rounded-[20px] bg-card p-3.5 ring-1 ring-line hover:bg-blush/30">
                <Avatar user={u} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15.5px] font-bold">{u.name}</p>
                  <p className="truncate text-[13px] text-muted">{u.bio}</p>
                  <div className="mt-1">
                    <CredibilityBadge score={u.credibility} />
                  </div>
                </div>
                <FollowButton userId={u.id} size="sm" />
              </Link>
            </li>
          ))}
        </ul>
        </>
      )}
    </div>
  );
}
