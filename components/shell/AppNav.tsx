"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Compass, Home, MapPin, Plus, Search, UserRound, Users, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { cityName } from "@/data";
import type { CityId } from "@/lib/types";
import { Logo } from "./Logo";
import { Sheet } from "./Sheet";
import { CityGrid } from "./CityPicker";
import { ThemeToggle } from "@/components/motion/ThemeToggle";
import { GlideTabs } from "@/components/motion/GlideTabs";
import { Magnetic } from "@/components/motion/Magnetic";

const TABS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/log", label: "Log", icon: Plus },
  { href: "/friends", label: "Friends", icon: Users },
  { href: "/profile", label: "Profile", icon: UserRound },
];

function activeTab(path: string): string | null {
  const t = TABS.find((t) => path === t.href || path.startsWith(t.href + "/"));
  if (t) return t.href;
  if (path === "/user") return "/friends";
  if (path === "/lists" || path === "/list") return "/profile";
  if (path === "/spot" || path === "/dish") return "/explore";
  return null;
}

// Pages that show one spot/list/person can't "switch" city, so picking a city takes you to that city's Home
const CITY_BOUND = ["/spot", "/share", "/list", "/user", "/log"];

function useCityPick() {
  const { setCity } = useStore();
  const path = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  return (c: CityId) => {
    setCity(c);
    if (CITY_BOUND.includes(path)) router.push("/home");
    else if (path === "/dish") router.replace(`/dish?q=${encodeURIComponent(params.get("q") ?? "")}&city=${c}`);
  };
}

/** City pill. On desktop the picker grows out of the pill itself; on phones it's a bottom sheet. */
export function CityPill() {
  const { city } = useStore();
  const pick = useCityPick();
  const [open, setOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDesktop(window.matchMedia("(min-width: 768px)").matches);
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-3 text-[14px] font-semibold ring-1 ring-inset ring-line transition-colors hover:bg-blush"
        aria-label={`City: ${cityName(city)}. Change city`}
      >
        <MapPin size={15} className="text-gold" /> {cityName(city)}
        <ChevronDown size={15} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && desktop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.6, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            style={{ originX: 0.85, originY: 0 }}
            className="absolute right-0 top-11 z-50 w-[460px] rounded-[26px] bg-card p-4 shadow-lift ring-1 ring-line"
          >
            <p className="mb-3 px-1 text-[14px] font-semibold text-muted">Choose a city</p>
            <CityGrid
              value={city}
              onPick={(c) => {
                pick(c);
                setOpen(false);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      {open && !desktop && (
        <Sheet title="Choose your city" sub="Home, Explore and the map follow this city" onClose={() => setOpen(false)}>
          <CityGrid
            value={city}
            onPick={(c) => {
              pick(c);
              setOpen(false);
            }}
          />
        </Sheet>
      )}
    </div>
  );
}

/** Search expand: the icon unrolls into a field and slides the neighbours aside. */
function SearchExpand({ wide = 280 }: { wide?: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <motion.form
      layout
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/explore?q=${encodeURIComponent(q.trim())}`);
        setOpen(false);
        setQ("");
      }}
      animate={{ width: open ? wide : 36 }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="relative h-9 shrink-0 overflow-hidden rounded-full bg-card ring-1 ring-inset ring-line"
    >
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setTimeout(() => input.current?.focus(), 60);
        }}
        className="absolute left-0 top-0 grid h-9 w-9 place-items-center"
        aria-label="Search spots or dishes"
      >
        <Search size={17} />
      </button>
      <input
        ref={input}
        value={q}
        tabIndex={open ? 0 : -1}
        onChange={(e) => setQ(e.target.value)}
        onBlur={() => !q && setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && (setQ(""), setOpen(false))}
        placeholder="Biryani, dosa, a spot…"
        aria-label="Search"
        className="h-full w-full bg-transparent pl-9 pr-8 text-[14px] placeholder:text-muted focus:outline-none"
      />
      {open && (
        <button type="button" onClick={() => (setQ(""), setOpen(false))} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted" aria-label="Close search">
          <X size={15} />
        </button>
      )}
    </motion.form>
  );
}

export function AppNav() {
  const path = usePathname();
  const { data } = useStore();
  // Render nothing until mounted, so the first client render matches the server HTML
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  if (!mounted || path === "/" || path === "/login" || path === "/welcome" || !data.session || !data.onboarded) return null;
  const active = activeTab(path);

  return (
    <>
      {/* Desktop */}
      <header className="sticky top-0 z-40 hidden border-b border-line/60 bg-paper/80 backdrop-blur-xl md:block">
        <nav className="mx-auto flex max-w-6xl items-center gap-5 px-8 py-3">
          <Logo />
          <GlideTabs active={active === "/log" ? null : active} className="flex items-center" pillClassName="bg-ink">
            {TABS.filter((t) => t.href !== "/log").map((t) => (
              <Link
                key={t.href}
                data-tab={t.href}
                href={t.href}
                className={`relative z-10 rounded-full px-3.5 py-1.5 text-[14.5px] font-semibold transition-colors duration-300 ${
                  active === t.href ? "text-paper" : "text-ink-soft hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </GlideTabs>
          <div className="ml-auto flex items-center gap-2">
            <SearchExpand />
            <CityPill />
            <ThemeToggle />
            <Magnetic>
              <Link
                href="/log"
                className="shine group inline-flex h-9 items-center gap-1.5 rounded-full bg-gold px-4 text-[14.5px] font-bold text-on-gold transition-[filter] hover:brightness-110"
              >
                <Plus size={17} strokeWidth={2.6} className="transition-transform duration-300 group-hover:rotate-90" /> Log a visit
              </Link>
            </Magnetic>
          </div>
        </nav>
      </header>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 border-b border-line/60 bg-paper/85 backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <Logo />
          <div className="flex items-center gap-2">
            <CityPill />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile bottom tabs: big targets, and the pill glides between them */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line/60 bg-paper/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden" aria-label="Main">
        <GlideTabs active={active === "/log" ? null : active} className="mx-auto grid max-w-md grid-cols-5 px-2 py-1.5" pillClassName="bg-blush">
          {TABS.map((t) => {
            const on = active === t.href;
            const Icon = t.icon;
            if (t.href === "/log")
              return (
                <Link key={t.href} href={t.href} className="relative z-10 flex flex-col items-center justify-center" aria-label="Log a visit">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold text-on-gold shadow-soft transition-[rotate,scale] duration-300 active:rotate-90 active:scale-90">
                    <Icon size={24} strokeWidth={2.6} />
                  </span>
                </Link>
              );
            return (
              <Link
                key={t.href}
                data-tab={t.href}
                href={t.href}
                className={`relative z-10 flex flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-semibold transition-colors ${on ? "text-ink" : "text-muted"}`}
              >
                <Icon size={22} strokeWidth={on ? 2.4 : 1.9} />
                {t.label}
              </Link>
            );
          })}
        </GlideTabs>
      </nav>
    </>
  );
}
