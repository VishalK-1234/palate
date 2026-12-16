"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

const PUBLIC = ["/", "/login"]; // reachable without signing in
const FULL_BLEED = ["/", "/login", "/welcome"]; // pages that draw edge to edge

/**
 * Waits for localStorage, routes people to the right place, and frames the page.
 * Signed out → landing or login. New user → /welcome. Signed in on /login → /home.
 * While waiting it shows a skeleton whose shimmer hands off to the real content.
 */
export function Frame({ children }: { children: ReactNode }) {
  const { ready, data } = useStore();
  const path = usePathname();
  const router = useRouter();

  const target = !ready
    ? null
    : !data.session
      ? PUBLIC.includes(path)
        ? null
        : "/login"
      : !data.onboarded
        ? path === "/welcome"
          ? null
          : "/welcome"
        : path === "/login" || path === "/welcome"
          ? "/home"
          : null; // the landing page stays viewable when signed in

  useEffect(() => {
    if (target && target !== path) router.replace(target);
  }, [target, path, router]);

  const fullBleed = FULL_BLEED.includes(path);
  const waiting = !ready || (target !== null && target !== path);

  if (waiting) return fullBleed ? <div className="min-h-dvh bg-paper" aria-busy /> : <Skeleton />;

  if (fullBleed) return <main className="handoff">{children}</main>;
  return (
    <main className="handoff mx-auto w-full max-w-6xl px-4 pb-28 pt-4 md:px-8 md:pb-20 md:pt-8">
      {/* Keyed on the route so every navigation gets the short rise-in */}
      <div key={path} className="page-in">
        {children}
      </div>
    </main>
  );
}

function Skeleton() {
  const block = "relative overflow-hidden rounded-[22px] bg-card";
  const sheen = (
    <span className="absolute inset-0 animate-[shimmer_1.1s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-ink/[0.06] to-transparent" />
  );
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10" aria-busy aria-label="Loading">
      <div className={`${block} h-10 w-2/3 max-w-xl`}>{sheen}</div>
      <div className={`${block} mt-4 h-12 max-w-2xl`}>{sheen}</div>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i}>
            <div className={`${block} aspect-[4/5]`}>{sheen}</div>
            <div className={`${block} mt-2 h-4 w-3/4`}>{sheen}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
