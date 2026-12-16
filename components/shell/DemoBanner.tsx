"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Info, X } from "lucide-react";

const KEY = "palate:banner";
const TEXT = "Prototype, built for demonstration only. All spots, reviews and users are fictional.";

/**
 * The demo notice. It can be closed, but it never disappears completely:
 * once closed it shrinks to a small "Demo data" pill in the corner that opens it again,
 * so every page still says the data is fictional.
 */
export function DemoBanner() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (localStorage.getItem(KEY) === "closed") setOpen(false);
    } catch {}
  }, []);

  const set = (v: boolean) => {
    setOpen(v);
    try {
      localStorage.setItem(KEY, v ? "open" : "closed");
    } catch {}
  };

  return (
    <>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="banner"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.65, 0, 0.35, 1] }}
            className="relative z-50 overflow-hidden bg-blush text-ink-soft"
          >
            <div className="flex items-center justify-center gap-2 py-1.5 pl-4 pr-11 text-center text-[12px] font-medium leading-snug">
              {TEXT}
            </div>
            <button
              onClick={() => set(false)}
              aria-label="Hide the demo notice"
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition-[background-color,transform] hover:rotate-90 hover:bg-card hover:text-ink"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!open && (
          <motion.button
            key="pill"
            onClick={() => set(true)}
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="fixed bottom-[92px] left-3 z-50 inline-flex h-8 items-center gap-1.5 rounded-full bg-card/90 px-3 text-[12px] font-semibold text-ink-soft shadow-soft ring-1 ring-line backdrop-blur md:bottom-4 md:left-4"
            aria-label="Show the demo notice"
            title={TEXT}
          >
            <Info size={13} /> Demo data
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
