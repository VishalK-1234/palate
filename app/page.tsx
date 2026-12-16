"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, BadgeCheck, MapPin, QrCode, Smartphone } from "lucide-react";
import { useStore } from "@/lib/store";
import { CITIES, REVIEWS, SPOTS } from "@/data";
import { PHOTOS } from "@/data/photos";
import { summarise, whatToOrder, reviewsForSpot } from "@/lib/selectors";
import { VERDICTS, VERDICT_LABEL, VERDICT_STYLE } from "@/lib/verdict";
import type { Verdict } from "@/lib/types";
import { Logo } from "@/components/shell/Logo";
import { ThemeToggle } from "@/components/motion/ThemeToggle";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { Intro } from "@/components/landing/Intro";
import { photoCandidates } from "@/components/spot/SpotPhoto";
import { photoUrl } from "@/data/photos";
import { DishAccordion } from "@/components/landing/DishAccordion";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { FallbackImg } from "@/components/spot/SpotPhoto";
import { VerdictChip } from "@/components/verdict/VerdictChip";

const HERO_SPOTS = ["hyd-01", "blr-01", "bom-12", "noi-11", "bom-02"];

const VERDICT_LINES: Record<Verdict, string> = {
  skip: "Not worth the trip or the money.",
  okayish: "Fine if you're nearby. Don't cross town for it.",
  getit: "Good. Order it without a second thought.",
  musttry: "Go out of your way for this one.",
};

const CITY_PHOTO: Record<string, number[]> = {
  hyderabad: PHOTOS.biryani,
  bengaluru: PHOTOS.southindian,
  mumbai: PHOTOS.pavbhaji,
  noida: PHOTOS.punjabi,
};

export default function Landing() {
  const { data } = useStore();
  const [introDone, setIntroDone] = useState(false);
  const onIntroDone = useCallback(() => setIntroDone(true), []);
  const signedIn = !!data.session && data.onboarded;
  const cta = signedIn ? { href: "/home", label: "Open Palate" } : { href: "/login", label: "Start tasting" };

  const all = useMemo(() => summarise(data), [data]);
  const byId = useMemo(() => new Map(all.map((s) => [s.spot.id, s])), [all]);
  const items = HERO_SPOTS.map((id) => {
    const s = byId.get(id)!;
    const order = whatToOrder(s.spot, reviewsForSpot(data, id));
    return { s, dish: order?.dishes[0] ?? s.spot.menu[0].name };
  });
  // The intro loader waits for the first hero photos (and fonts) before revealing the page
  const introImages = useMemo(
    () =>
      HERO_SPOTS.slice(0, 2).flatMap((id) => {
        const first = photoCandidates(byId.get(id)!.spot)[0];
        return first ? [photoUrl(first, 900)] : [];
      }),
    [byId],
  );
  const featured = byId.get("hyd-01")!;
  const featuredOrder = whatToOrder(featured.spot, reviewsForSpot(data, "hyd-01"))?.dishes.join(" + ") ?? "";
  // What a star app would show for the same votes: a weighted average out of 5
  const stars = (
    (featured.votes.skip * 1.6 + featured.votes.okayish * 3.1 + featured.votes.getit * 4.1 + featured.votes.musttry * 4.7) /
    featured.total
  ).toFixed(1);

  // Shrinking hero: as you scroll past it, the hero scales down into a rounded card
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const radius = useTransform(scrollYProgress, [0, 0.4], [0, 40]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0.25]);

  return (
    <div className="relative">
      <Intro onDone={onIntroDone} images={introImages} />

      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5 md:px-10">
          <Logo />
          <nav className="flex items-center gap-2 md:gap-3">
            <a href="#how" className="hidden rounded-full px-3 py-1.5 text-[14.5px] font-semibold text-ink-soft hover:text-ink md:inline">
              How it works
            </a>
            <a href="#cities" className="hidden rounded-full px-3 py-1.5 text-[14.5px] font-semibold text-ink-soft hover:text-ink md:inline">
              Cities
            </a>
            <ThemeToggle />
            <Link href={cta.href} className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[14px] font-bold text-paper">
              {signedIn ? "Open app" : "Log in"}
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <motion.section ref={hero} style={{ scale, borderRadius: radius }} className="grain relative origin-top overflow-hidden bg-paper">
        <motion.div style={{ opacity: fade }} className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-28 md:grid-cols-[1fr_1.15fr] md:items-center md:gap-12 md:px-10 md:pb-24 md:pt-36">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={introDone ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-[13.5px] font-semibold text-ink-soft ring-1 ring-line"
            >
              <span className="h-2 w-2 rounded-full bg-gold" /> A food diary for India
            </motion.p>
            <h1 className="mt-6 font-display text-[88px] leading-[0.86] sm:text-[120px] lg:text-[168px]">
              {["Worth", "it?"].map((w, i) => (
                <span key={w} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className={`block ${i === 1 ? "text-gold" : ""}`}
                    initial={{ y: "105%" }}
                    animate={introDone ? { y: 0 } : {}}
                    transition={{ duration: 0.8, delay: 0.1 + i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={introDone ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.4 }}>
              <p className="mt-6 max-w-[34ch] text-[18px] leading-relaxed text-ink-soft md:text-[19px]">
                Palate splits every spot&apos;s rating into four honest verdicts and tells you the exact dishes regulars order.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <Link
                    href={cta.href}
                    className="group inline-flex h-14 items-center gap-2 rounded-full bg-gold pl-6 pr-5 text-[16px] font-bold text-on-gold shadow-lift"
                  >
                    {cta.label}
                    <ArrowRight size={19} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </Magnetic>
              </div>
              <p className="tnum mt-6 text-[13.5px] text-muted">
                {SPOTS.length} spots and {REVIEWS.length.toLocaleString("en-IN")} reviews across {CITIES.length} cities in this prototype
              </p>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(12% 0 12% 100% round 26px)" }}
            animate={introDone ? { opacity: 1, clipPath: "inset(0% 0 0% 0% round 26px)" } : {}}
            transition={{ duration: 1, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
          >
            <DishAccordion items={items} />
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Verdicts */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <Reveal>
          <h2 className="max-w-3xl font-display text-[44px] leading-[0.95] md:text-[72px]">Four verdicts instead of stars</h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            Every spot and every dish gets one of these. A spot&apos;s page shows the exact split, so 40% Must Try and 40% Skip
            never blur into the same 3.5.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...VERDICTS].reverse().map((v, i) => (
            <Reveal key={v} delay={i * 90}>
              <div className="group relative h-full overflow-hidden rounded-[26px] bg-card p-6 ring-1 ring-line transition-transform duration-500 hover:-translate-y-1">
                <span className={`absolute -right-10 -top-10 h-36 w-36 rounded-full ${VERDICT_STYLE[v].bar} opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-40`} />
                <VerdictChip verdict={v} size="lg" solid />
                <p className="mt-10 font-display text-[30px] leading-[1.02]">{VERDICT_LABEL[v]}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{VERDICT_LINES[v]}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Before / after */}
      <section id="compare" className="mx-auto max-w-7xl scroll-mt-10 px-5 pb-20 md:px-10 md:pb-28">
        <Reveal>
          <h2 className="max-w-3xl font-display text-[44px] leading-[0.95] md:text-[72px]">Stars versus verdicts</h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="mb-10 mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            Drag the handle. Same spot, same {featured.total.toLocaleString("en-IN")} votes: on the left the usual average, on the right
            what Palate shows.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <BeforeAfter s={featured} order={featuredOrder} stars={stars} />
        </Reveal>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-10 bg-card py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <Reveal>
            <h2 className="font-display text-[44px] leading-[0.95] md:text-[72px]">How it works</h2>
          </Reveal>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Log the visit",
                d: "Pick the spot, the date and who you went with. Check in with GPS, the spot's Palate QR code or a UPI receipt to mark it verified.",
                art: (
                  <div className="flex gap-2">
                    {[MapPin, QrCode, Smartphone].map((I, k) => (
                      <span key={k} className={`grid h-12 w-12 place-items-center rounded-2xl ${k === 0 ? "bg-gold text-on-gold" : "bg-blush text-ink-soft"}`}>
                        <I size={20} />
                      </span>
                    ))}
                    <span className="ml-auto inline-flex items-center gap-1 self-center rounded-full bg-getit/15 px-2.5 py-1 text-[12.5px] font-bold text-getit-ink">
                      <BadgeCheck size={14} /> Verified
                    </span>
                  </div>
                ),
              },
              {
                n: "02",
                t: "Rate every dish",
                d: "Each dish gets its own verdict, so one weak starter doesn't drag down a great biryani.",
                art: (
                  <ul className="space-y-2 text-[14px]">
                    {(
                      [
                        ["Mutton dum biryani", "musttry"],
                        ["Chicken 65", "getit"],
                        ["Chicken manchurian", "skip"],
                      ] as const
                    ).map(([d, v]) => (
                      <li key={d} className="flex items-center justify-between gap-2 rounded-xl bg-blush px-3 py-2">
                        <span className="truncate font-semibold">{d}</span>
                        <VerdictChip verdict={v} size="sm" />
                      </li>
                    ))}
                  </ul>
                ),
              },
              {
                n: "03",
                t: "Share your order",
                d: "Star the dish or combo you'd tell a friend to get. It adds to the spot's What to order card and your shareable verdict card.",
                art: (
                  <div className="rounded-2xl bg-gold p-4 text-on-gold">
                    <p className="text-[12.5px] font-semibold opacity-75">My order</p>
                    <p className="text-[18px] font-bold leading-snug">Mutton dum biryani + Double ka meetha</p>
                  </div>
                ),
              },
            ].map((step, i) => (
              <Reveal key={step.n} delay={i * 100}>
                <li className="flex h-full flex-col rounded-[26px] bg-paper p-6 ring-1 ring-line">
                  <span className="tnum font-display text-[20px] text-gold">{step.n}</span>
                  <h3 className="mt-2 font-display text-[30px] leading-[1.02]">{step.t}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{step.d}</p>
                  <div className="mt-auto pt-8">{step.art}</div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Cities */}
      <section id="cities" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20 md:px-10 md:py-28">
        <Reveal>
          <h2 className="max-w-3xl font-display text-[44px] leading-[0.95] md:text-[72px]">Four cities to start</h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            Street carts, Irani cafés, dhabas and fine dining, side by side. Community-added carts appear once three people check in.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CITIES.map((c, i) => {
            const spots = SPOTS.filter((s) => s.city === c.id).length;
            const ids = new Set(SPOTS.filter((s) => s.city === c.id).map((s) => s.id));
            const reviews = REVIEWS.filter((r) => ids.has(r.spotId)).length;
            return (
              <Reveal key={c.id} delay={i * 90}>
                <Link href={cta.href} className="group relative block aspect-[3/4] overflow-hidden rounded-[26px] bg-blush">
                  <FallbackImg ids={CITY_PHOTO[c.id].slice(0, 5)} width={600} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <span className="absolute inset-x-5 bottom-5 text-white">
                    <span className="block font-display text-[34px] leading-none">{c.name}</span>
                    <span className="tnum mt-2 block text-[14px] text-white/80">
                      {spots} spots · {reviews} reviews
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Closing */}
      <section className="px-5 pb-10 md:px-10">
        <Reveal>
          <div className="grain relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-gold px-6 py-16 text-on-gold md:px-14 md:py-24">
            <p className="text-[15px] font-semibold opacity-75">Free to use. Built for India&apos;s food, from carts to fine dining.</p>
            <h2 className="mt-5 max-w-4xl font-display text-[52px] leading-[0.92] md:text-[96px]">Find your next Must Try</h2>
            <div className="mt-10">
              <Magnetic>
                <Link href={cta.href} className="inline-flex h-14 items-center gap-2 rounded-full bg-[#14151b] px-7 text-[16px] font-bold text-[#f2eee4]">
                  {cta.label} <ArrowRight size={19} />
                </Link>
              </Magnetic>
            </div>
          </div>
        </Reveal>
        <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 py-8 text-[13.5px] text-muted">
          <Logo />
          <p>Prototype built by Team Outlier for SANKALP 2.0. Every spot, review and person here is fictional.</p>
        </footer>
      </section>
    </div>
  );
}
