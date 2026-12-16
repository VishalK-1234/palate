"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getUser } from "@/data";
import { ProfileView } from "@/components/profile/ProfileView";
import { EmptyState } from "@/components/shell/Section";

export default function UserPage() {
  return (
    <Suspense>
      <UserLoader />
    </Suspense>
  );
}

function UserLoader() {
  const id = useSearchParams().get("id") ?? "";
  const user = getUser(id);
  if (!user)
    return (
      <div className="mt-10">
        <EmptyState title="We couldn't find that person">
          <Link href="/friends" className="font-semibold text-musttry underline">
            Find people to follow
          </Link>
        </EmptyState>
      </div>
    );
  return <ProfileView key={user.id} user={user} />;
}
