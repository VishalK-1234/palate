"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { BadgeCheck, ChevronsLeftRight, Star } from "lucide-react";
import { VerdictMeter } from "@/components/verdict/VerdictMeter";
import { FallbackImg, photoCandidates } from "@/components/spot/SpotPhoto";
import type { SpotSummary } from "@/lib/selectors";

/**
 * Before / after: drag the divider to compare a star-rating listing with the same spot on Palate.
 * The handle's bubble swings with how fast you drag (velocity tilt).
 */
export function BeforeAfter({ s, order, stars }: { s: SpotSummary; order: string; stars: string }) {
  const box = useRef<HTMLDivElement>(null);
  const pos = useMotionValue(52); // percent from the left
  const smooth = useSpring(pos, { stiffness: 500, damping: 40 });
  const clip = useTransform(smooth, (p) => `inset(0 ${100 - p}% 0 0)`);
  const left = useTransform(smooth, (p) => `${p}%`);
  const velocity = useVelocity(pos);
  const tilt = useSpring(useTransform(velocity, [-400, 0, 400], [-24, 0, 24], { clamp: true }), { stiffness: 220, damping: 12 });
  const [dragging, setDragging] = useState(false);

  // First time it scrolls into view, sweep the handle across once to show it can be dragged
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        animate(pos, [52, 82, 22, 52], { duration: 2.2, ease: "easeInOut", delay: 0.4 });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [pos]);

  const setFrom = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    pos.set(Math.min(96, Math.max(4, ((clientX - r.left) / r.width) * 100)));
  };

  const card = "absolute inset-0 grid gap-5 p-5 md:grid-cols-[220px_1fr] md:p-8";
  return (
    <div
      ref={box}
      className="relative h-[560px] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[32px] ring-1 ring-line md:h-[440px]"
      onPointerDown={(e) => {
        setDragging(true);
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        setFrom(e.clientX);
      }}
      onPointerMove={(e) => dragging && setFrom(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      {/* After: Palate */}
      <div className={`${card} bg-card`}>
        <FallbackImg ids={photoCandidates(s.spot)} width={500} className="hidden h-full w-full rounded-[22px] object-cover md:block" />
        <div className="flex min-w-0 flex-col">
          <p className="text-[14px] font-semibold text-gold">On Palate</p>
          <p className="mt-1 font-display text-[30px] leading-[1.02] md:text-[38px]">{s.spot.name}</p>
          <div className="mt-5 max-w-md">
            <VerdictMeter votes={s.votes} />
          </div>
          <div className="mt-auto rounded-2xl bg-gold px-4 py-3 text-on-gold">
            <p className="text-[12.5px] font-semibold opacity-75">What regulars order</p>
            <p className="text-[17px] font-bold">{order}</p>
          </div>
        </div>
      </div>

      {/* Before: a typical star-rating listing */}
      <motion.div className={`${card} bg-blush`} style={{ clipPath: clip }}>
        <div className="hidden h-full w-full rounded-[22px] bg-line/70 md:block" />
        <div className="flex min-w-0 flex-col">
          <p className="text-[14px] font-semibold text-muted">On a star-rating app</p>
          <p className="mt-1 font-display text-[30px] leading-[1.02] text-ink-soft md:text-[38px]">{s.spot.name}</p>
          <div className="mt-5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#3f8f4d] px-2 py-1 text-[18px] font-bold text-white">
              {stars} <Star size={15} fill="currentColor" />
            </span>
            <span className="text-[14px] text-muted">{s.total.toLocaleString("en-IN")} ratings</span>
          </div>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
            A single average. It can&apos;t tell you whether people loved it or just found it fine, and nothing says what to order.
          </p>
          <div className="mt-auto rounded-2xl border border-dashed border-line px-4 py-3 text-muted">
            <p className="text-[12.5px] font-semibold">What to order</p>
            <p className="text-[17px] font-bold">A 64-item menu. Good luck.</p>
          </div>
        </div>
      </motion.div>

      {/* Divider and handle */}
      <motion.div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-gold" style={{ left }}>
        <motion.div
          className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-on-gold shadow-lift"
          style={{ rotate: tilt }}
        >
          <ChevronsLeftRight size={24} strokeWidth={2.6} />
        </motion.div>
      </motion.div>
      <input
        type="range"
        min={4}
        max={96}
        defaultValue={52}
        aria-label="Compare a star rating with Palate"
        onChange={(e) => pos.set(Number(e.target.value))}
        className="sr-only"
      />
      <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1 rounded-full bg-paper/80 px-3 py-1 text-[12.5px] font-semibold text-ink-soft backdrop-blur md:inline-flex">
        <BadgeCheck size={14} className="text-getit" /> {s.spot.verifiedVisits.toLocaleString("en-IN")} verified visits
      </span>
    </div>
  );
}
