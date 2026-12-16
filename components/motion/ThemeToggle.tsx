"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("palate:theme", t);
  } catch {}
}

/**
 * Toggle squash: the knob stretches while it slides, then lands round.
 * The sun and moon swap with a blur cross-fade, and the page changes theme
 * with a circular reveal that grows out of the toggle.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [moving, setMoving] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setMoving(true);
    setTimeout(() => setMoving(false), 260);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || reduce) {
      applyTheme(next);
      return;
    }
    const r = ref.current!.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = doc.startViewTransition(() => applyTheme(next));
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 560, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  };

  const dark = theme === "dark";
  return (
    <button
      ref={ref}
      onClick={toggle}
      role="switch"
      aria-checked={!dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="relative h-8 w-[58px] shrink-0 rounded-full bg-blush ring-1 ring-inset ring-line"
    >
      <motion.span
        className="absolute top-1 grid h-6 w-6 place-items-center rounded-full bg-gold text-on-gold shadow-soft"
        animate={{ left: dark ? 4 : 30, scaleX: moving ? 1.45 : 1, scaleY: moving ? 0.82 : 1 }}
        transition={{
          left: { type: "spring", stiffness: 520, damping: 34 },
          scaleX: { type: "spring", stiffness: 600, damping: 18 },
          scaleY: { type: "spring", stiffness: 600, damping: 18 },
        }}
        style={{ originX: dark ? 0 : 1 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={theme}
            initial={{ opacity: 0, filter: "blur(4px)", scale: 0.6, rotate: -60 }}
            animate={{ opacity: 1, filter: "blur(0px)", scale: 1, rotate: 0 }}
            exit={{ opacity: 0, filter: "blur(4px)", scale: 0.6, rotate: 60 }}
            transition={{ duration: 0.22 }}
            className="grid place-items-center"
          >
            {dark ? <Moon size={14} strokeWidth={2.5} /> : <Sun size={14} strokeWidth={2.5} />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}
