"use client";

import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownUp, Check, ChevronDown } from "lucide-react";

export interface SortOption<T extends string> {
  value: T;
  label: string;
  hint: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

/**
 * Sort picker. The menu grows out of the button it belongs to (origin-aware),
 * items stagger in, the highlight follows the pointer and keyboard,
 * and each option says in one line what it sorts by.
 */
export function SortMenu<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SortOption<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<T | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (v: T) => {
    onChange(v);
    setOpen(false);
    button.current?.focus();
  };

  const onListKey = (e: React.KeyboardEvent) => {
    const i = options.findIndex((o) => o.value === (hover ?? value));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = options[(i + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length];
      setHover(next.value);
      document.getElementById(`${listId}-${next.value}`)?.focus();
    }
  };

  const Icon = current.icon;
  return (
    // On phones the menu anchors to the whole controls row (the parent must be relative), so it never runs off screen
    <div ref={box} className="min-w-0 sm:relative">
      <motion.button
        ref={button}
        type="button"
        onClick={() => {
          setHover(value);
          setOpen((o) => !o);
        }}
        whileTap={{ scale: 0.95 }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Sort: ${current.label}`}
        className={`inline-flex h-10 max-w-full items-center gap-2 rounded-full pl-3 pr-3.5 text-[14px] font-bold ring-inset transition-colors ${
          open ? "bg-ink text-paper ring-0" : "bg-card ring-1 ring-line hover:bg-blush"
        }`}
      >
        <ArrowDownUp size={15} className="hidden shrink-0 opacity-70 sm:block" />
        <span className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current.value}
              className="inline-flex items-center gap-1.5 truncate"
              initial={{ y: 14, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: -14, opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.22 }}
            >
              <Icon size={15} className="shrink-0" />
              {current.label}
            </motion.span>
          </AnimatePresence>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", stiffness: 420, damping: 24 }}>
          <ChevronDown size={16} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Sort spots by"
            onKeyDown={onListKey}
            onPointerLeave={() => setHover(null)}
            initial={{ opacity: 0, scale: 0.6, y: -6, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.85, y: -4, filter: "blur(4px)", transition: { duration: 0.14 } }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            style={{ transformOrigin: "top left" }}
            className="absolute left-0 top-12 z-50 w-[min(300px,calc(100vw-2rem))] rounded-[22px] bg-card p-1.5 shadow-lift ring-1 ring-line"
          >
            {options.map((o, i) => {
              const on = o.value === value;
              const lit = (hover ?? value) === o.value;
              const OIcon = o.icon;
              return (
                <motion.li
                  key={o.value}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 + i * 0.035, duration: 0.2 }}
                >
                  <button
                    id={`${listId}-${o.value}`}
                    role="option"
                    aria-selected={on}
                    autoFocus={on}
                    onClick={() => pick(o.value)}
                    onPointerEnter={() => setHover(o.value)}
                    onFocus={() => setHover(o.value)}
                    className="relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left focus-visible:outline-none"
                  >
                    {lit && (
                      <motion.span
                        layoutId={`${listId}-hl`}
                        className="absolute inset-0 rounded-2xl bg-blush"
                        transition={{ type: "spring", stiffness: 600, damping: 40 }}
                      />
                    )}
                    <span
                      className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${
                        on ? "bg-gold text-on-gold" : "bg-paper text-ink-soft ring-1 ring-inset ring-line"
                      }`}
                    >
                      <OIcon size={17} />
                    </span>
                    <span className="relative min-w-0 flex-1 whitespace-normal">
                      <span className="block text-[14.5px] font-bold leading-tight">{o.label}</span>
                      <span className="block text-[12.5px] leading-snug text-muted">{o.hint}</span>
                    </span>
                    {on && <Check size={17} strokeWidth={2.8} className="relative shrink-0 text-musttry-ink" />}
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
