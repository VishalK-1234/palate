"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const BARS = [
  { w: 16, c: "var(--skip)" },
  { w: 22, c: "var(--okay)" },
  { w: 32, c: "var(--getit)" },
  { w: 52, c: "var(--musttry)" },
];

const EASE = [0.76, 0, 0.24, 1] as const;
const MIN_MS = 1500; // long enough to read the logo
const MAX_MS = 3800; // never hold the page hostage on a slow connection

type Phase = "logo" | "loading" | "full" | "grow" | "gone";

function preload(urls: string[]): Promise<void> {
  return Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((res) => {
          const img = new Image();
          img.onload = img.onerror = () => res();
          img.src = src;
        }),
    ),
  ).then(() => undefined);
}

/**
 * Opening sequence, once per browser session.
 * 1. The logo appears: the wordmark rises and the four verdict bars slide in.
 * 2. The bars become the loader: they pulse like a level meter while the hero photos and fonts load.
 * 3. When loading is done the bars settle into a full meter, the gold Must Try bar grows to fill
 *    the screen, and the screen wipes up to reveal the landing page.
 */
export function Intro({ onDone, images = [] }: { onDone: () => void; images?: string[] }) {
  const [phase, setPhase] = useState<Phase>("logo");
  const [progress, setProgress] = useState(0);
  const gold = useRef<HTMLSpanElement>(null);
  const [from, setFrom] = useState<DOMRect | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem("palate:intro") === "1";
      sessionStorage.setItem("palate:intro", "1");
    } catch {}
    if (reduce || seen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase("gone");
      onDone();
      return;
    }

    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => timers.push(setTimeout(() => alive && fn(), ms));
    const start = performance.now();

    later(650, () => setPhase("loading"));

    // Real loading work, counted so the percentage means something
    const jobs = [document.fonts?.ready.then(() => undefined) ?? Promise.resolve(), ...images.map((u) => preload([u]))];
    let done = 0;
    jobs.forEach((j) => j.then(() => alive && setProgress(Math.round((++done / jobs.length) * 100))));
    const loaded = Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, MAX_MS))]);

    loaded.then(() => {
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      later(wait, () => {
        setProgress(100);
        setPhase("full");
        later(420, () => {
          // Start the takeover exactly where the gold bar sits, so the logo itself becomes the page
          setFrom(gold.current?.getBoundingClientRect() ?? null);
          setPhase("grow");
        });
        later(420 + 780, () => {
          setPhase("gone");
          onDone();
        });
      });
    });

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [onDone, images]);

  const skip = () => {
    setPhase("gone");
    onDone();
  };

  return (
    <AnimatePresence>
      {phase !== "gone" && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] grid cursor-pointer place-items-center bg-[#0d0e13] text-[#f2eee4]"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: EASE }}
          onClick={skip}
          role="status"
          aria-label="Loading Palate"
        >
          <div className="flex items-center gap-4">
            <div className="overflow-hidden pb-1">
              <motion.p
                className="font-display text-[56px] leading-none md:text-[84px]"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              >
                palate
              </motion.p>
            </div>
            <div className="mt-3 flex h-[22px] items-end gap-[4px] md:mt-5 md:h-7">
              {BARS.map((b, i) => (
                <motion.span
                  key={i}
                  ref={i === 3 ? gold : undefined}
                  className={`block h-full ${i === 0 ? "rounded-l-full" : ""} ${i === 3 ? "rounded-r-full" : ""}`}
                  style={{ width: b.w, background: b.c, originY: 1, originX: 0 }}
                  initial={{ scaleX: 0, scaleY: 1 }}
                  animate={
                    phase === "loading"
                      ? { scaleX: 1, scaleY: [1, 0.35, 1] }
                      : { scaleX: 1, scaleY: 1 }
                  }
                  transition={
                    phase === "loading"
                      ? { scaleY: { duration: 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.12 }, scaleX: { duration: 0 } }
                      : phase === "logo"
                        ? { delay: 0.25 + i * 0.09, duration: 0.4, ease: [0.65, 0, 0.35, 1] }
                        : { type: "spring", stiffness: 500, damping: 18 }
                  }
                />
              ))}
            </div>
          </div>

          <motion.p
            className="tnum absolute bottom-10 left-1/2 -translate-x-1/2 text-[13px] text-[#8b8f99]"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "loading" || phase === "full" ? 1 : 0 }}
          >
            Loading the menu {progress}%
          </motion.p>

          {/* The gold bar takes over the screen */}
          {phase === "grow" && from && (
            <motion.div
              className="fixed bg-[var(--musttry)]"
              initial={{ left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: 999 }}
              animate={{ left: 0, top: 0, width: "100vw", height: "100dvh", borderRadius: 0 }}
              transition={{ duration: 0.78, ease: EASE }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
