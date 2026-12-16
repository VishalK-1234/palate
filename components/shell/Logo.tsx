"use client";

import Link from "next/link";

// The mark is a tiny verdict meter: Skip, Okay-ish, Get It, and a longer gold Must Try
export function LogoMark({ className = "" }: { className?: string }) {
  // logo-bars: on hover of the parent link the bars bounce like a level meter
  return (
    <span className={`logo-bars inline-flex h-3 items-end gap-[2px] ${className}`} aria-hidden>
      <span className="h-full w-1.5 rounded-l-full bg-skip" />
      <span className="h-full w-2 bg-okay" />
      <span className="h-full w-3 bg-getit" />
      <span className="h-full w-5 rounded-r-full bg-gold" />
    </span>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Palate, about and home">
      <span className={`font-display leading-none ${size === "lg" ? "text-[40px]" : "text-[26px]"}`}>palate</span>
      <LogoMark className={size === "lg" ? "mt-1.5 h-4" : "mt-1"} />
    </Link>
  );
}
