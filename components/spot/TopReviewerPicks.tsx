import Link from "next/link";
import type { ReviewerPick, TastePick } from "@/lib/selectors";
import { Avatar } from "@/components/user/Avatar";
import { CredibilityBadge } from "@/components/user/CredibilityBadge";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { userHref } from "./ReviewCard";

export function TopReviewerPicks({ picks }: { picks: ReviewerPick[] }) {
  if (!picks.length) return <p className="text-[14px] text-muted">No regulars yet.</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {picks.map(({ user, review, order }) => (
        <li key={user.id} className="rounded-2xl bg-paper/70 p-3.5">
          <div className="flex items-center gap-2.5">
            <Link href={userHref(user.id)}>
              <Avatar user={user} size={34} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={userHref(user.id)} className="block truncate text-[14.5px] font-bold hover:underline">
                {user.name}
              </Link>
              <CredibilityBadge score={user.credibility} />
            </div>
            <VerdictChip verdict={review.verdict} size="sm" />
          </div>
          <p className="mt-2.5 text-[12.5px] text-muted">Their order</p>
          <p className="text-[15px] font-bold leading-snug">{order.join(" + ")}</p>
        </li>
      ))}
    </ul>
  );
}

export function TastePicks({ picks }: { picks: TastePick[] }) {
  if (!picks.length)
    return <p className="text-[14px] text-muted">Log a few more visits and we&apos;ll find people who eat like you.</p>;
  return (
    <ul className="divide-y divide-line">
      {picks.map(({ user, review, match }) => (
        <li key={user.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
          <Avatar user={user} size={32} />
          <div className="min-w-0 flex-1">
            <Link href={userHref(user.id)} className="block truncate text-[14.5px] font-bold hover:underline">
              {user.name}
            </Link>
            <p className="text-[12.5px] text-muted">{match}% taste match</p>
          </div>
          <VerdictChip verdict={review.verdict} size="sm" />
        </li>
      ))}
    </ul>
  );
}
