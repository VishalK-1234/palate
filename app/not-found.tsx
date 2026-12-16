import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <p className="font-display text-[72px] leading-none text-musttry">404</p>
      <h1 className="mt-3 text-[22px] font-bold">This page isn&apos;t on the menu</h1>
      <p className="mt-2 text-[15px] text-muted">The link may be old, or the spot was removed from the demo.</p>
      <Link href="/home" className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-[15px] font-bold text-paper">
        Back to Home
      </Link>
    </div>
  );
}
