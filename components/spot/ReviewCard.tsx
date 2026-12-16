"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Heart } from "lucide-react";
import { getUser } from "@/data";
import { useStore } from "@/lib/store";
import { reviewLikes } from "@/lib/selectors";
import type { Review, Spot } from "@/lib/types";
import { COMPANY_LABEL, VERIFY_LABEL, relativeDate, rupees } from "@/lib/format";
import { VERDICT_STYLE } from "@/lib/verdict";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { Avatar } from "@/components/user/Avatar";
import { CredibilityBadge } from "@/components/user/CredibilityBadge";
import { SpotPhoto } from "./SpotPhoto";
import { spotHref } from "./SpotCard";

export const userHref = (id: string) => (id === "me" ? "/profile" : `/user?id=${id}`);

export function VerifiedBadge({ method }: { method: Review["verified"] }) {
  if (!method) return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-getit/12 px-2 py-0.5 text-[11.5px] font-bold text-getit-ink"
      title={`Verified by ${VERIFY_LABEL[method]}`}
    >
      <BadgeCheck size={13} strokeWidth={2.4} /> Verified visit
    </span>
  );
}

const BURST = [0, 60, 120, 180, 240, 300];

export function LikeButton({ review }: { review: Review }) {
  const { data, toggleLikeReview } = useStore();
  const liked = data.likedReviews.includes(review.id);
  const count = reviewLikes(data, review);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleLikeReview(review.id);
      }}
      aria-pressed={liked}
      aria-label={liked ? "Unlike review" : "Like review"}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-semibold transition-colors ${
        liked ? "text-[#e5484d]" : "text-muted hover:bg-blush hover:text-ink"
      }`}
    >
      <span className="relative grid place-items-center">
        {/* A small ring of dots bursts out when you like */}
        <AnimatePresence initial={false}>
          {liked &&
            BURST.map((deg) => (
              <motion.span
                key={deg}
                aria-hidden
                className="absolute h-1 w-1 rounded-full bg-[#e5484d]"
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: Math.cos((deg * Math.PI) / 180) * 13,
                  y: Math.sin((deg * Math.PI) / 180) * 13,
                  opacity: 0,
                  scale: 0.4,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            ))}
        </AnimatePresence>
        <motion.span
          key={String(liked)}
          initial={{ scale: liked ? 0.3 : 1.2 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 14 }}
          className="grid place-items-center"
        >
          <Heart size={15} fill={liked ? "currentColor" : "none"} strokeWidth={2.2} />
        </motion.span>
      </span>
      {/* The count rolls up or down */}
      <span className="tnum relative inline-flex overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={count}
            initial={{ y: liked ? 12 : -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: liked ? -12 : 12, opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

export function ReviewCard({ review, spot, showSpot = false }: { review: Review; spot?: Spot; showSpot?: boolean }) {
  const { me } = useStore();
  const isMe = review.userId === "me";
  const user = isMe ? me : getUser(review.userId);
  const orderNames = review.recommendedOrder.map(
    (id) => review.dishes.find((d) => d.dishId === id)?.name ?? spot?.menu.find((m) => m.id === id)?.name ?? "",
  );

  return (
    <article className={`rounded-[22px] bg-card p-4 ring-1 md:p-5 ${isMe ? "ring-2 ring-musttry/40" : "ring-line"}`}>
      {showSpot && spot && (
        <Link href={spotHref(spot.id)} className="mb-3 flex items-center gap-3 rounded-2xl bg-paper/70 p-2 pr-3 hover:bg-blush/60">
          <SpotPhoto spot={spot} width={160} className="h-11 w-11 shrink-0 rounded-xl" emojiSize="text-xl" />
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold">{spot.name}</span>
            <span className="block truncate text-[12.5px] text-muted">{spot.area}</span>
          </span>
        </Link>
      )}
      <header className="flex items-start gap-3">
        {user && (
          <Link href={userHref(user.id)}>
            <Avatar user={user} size={40} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href={userHref(review.userId)} className="text-[15px] font-bold hover:underline">
              {isMe ? "You" : user?.name}
            </Link>
            {user && !isMe && <CredibilityBadge score={user.credibility} />}
          </div>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {relativeDate(review.date)} · {COMPANY_LABEL[review.company]} · {rupees(review.spendPerPerson)} per person
          </p>
        </div>
        <VerdictChip verdict={review.verdict} />
      </header>

      <p className="mt-3 text-[15.5px] leading-relaxed text-ink">{review.text}</p>

      {review.dishes.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {review.dishes.map((d) => (
            <li key={d.dishId} className="inline-flex items-center gap-1.5 rounded-xl bg-paper px-2.5 py-1.5 text-[13px]" title={d.note}>
              <span className={`h-2 w-2 rounded-full ${VERDICT_STYLE[d.verdict].dot}`} />
              <span className="font-semibold">{d.name}</span>
              {d.note && <span className="hidden text-muted sm:inline">· {d.note.toLowerCase()}</span>}
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        {orderNames.filter(Boolean).length > 0 ? (
          <p className="text-[13.5px]">
            <span className="text-muted">Their order: </span>
            <b className="font-bold">{orderNames.filter(Boolean).join(" + ")}</b>
          </p>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <VerifiedBadge method={review.verified} />
          <LikeButton review={review} />
        </div>
      </footer>
    </article>
  );
}
