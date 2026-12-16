"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { cityName } from "@/data";
import { suggestedUsers } from "@/lib/selectors";
import type { CityId } from "@/lib/types";
import { Logo } from "@/components/shell/Logo";
import { CityGrid } from "@/components/shell/CityPicker";
import { Avatar } from "@/components/user/Avatar";
import { CredibilityBadge } from "@/components/user/CredibilityBadge";
import { FollowButton } from "@/components/user/FollowButton";
import { ThemeToggle } from "@/components/motion/ThemeToggle";
import { RevealText } from "@/components/motion/RevealText";
import { ProgressButton } from "@/components/motion/ProgressButton";

const SLIDE = {
  initial: { opacity: 0, x: 40, filter: "blur(6px)" },
  animate: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: { opacity: 0, x: -40, filter: "blur(6px)" },
  transition: { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] as const },
};

// Onboarding after OTP: pick a city, then follow a few regulars
export default function WelcomePage() {
  const { data, setCity, finishOnboarding, toggleFollow } = useStore();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [city, setLocalCity] = useState<CityId | null>(data.city);

  const people = city ? suggestedUsers(data, city, 6) : [];
  const following = people.filter((u) => data.follows.includes(u.id)).length;

  return (
    <div className="min-h-[calc(100dvh-32px)] px-5 pb-12 pt-6 md:px-8 md:pt-10">
      <div className="mx-auto max-w-2xl">
        <header className="flex items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-3">
            <span className="tnum text-[13.5px] font-semibold text-muted">Step {step} of 2</span>
            <ThemeToggle />
          </div>
        </header>

        {/* Progress meter: two segments, the second fills with a spring when you move on */}
        <div className="mt-5 flex gap-1.5" aria-hidden>
          <span className="h-1.5 flex-1 rounded-full bg-gold" />
          <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-gold"
              initial={false}
              animate={{ scaleX: step === 2 ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 22 }}
            />
          </span>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.section key="city" {...SLIDE} className="mt-10 md:mt-14">
              <RevealText text="Where do you eat?" className="font-display text-[42px] leading-[1] md:text-[60px]" />
              <p className="mt-3 max-w-md text-[15.5px] text-ink-soft md:text-[16.5px]">
                Pick your city. You can change it anytime from the top bar or your profile.
              </p>
              <div className="mt-8">
                <CityGrid value={city} onPick={setLocalCity} />
              </div>
              <div className="mt-8">
                {city ? (
                  <ProgressButton
                    action={() => setCity(city)}
                    onDone={() => setStep(2)}
                    busyLabel="Setting your city"
                    doneLabel={cityName(city)}
                    duration={500}
                    className="h-14 w-full rounded-2xl bg-gold text-[16.5px] font-bold text-on-gold shadow-soft"
                  >
                    Continue with {cityName(city)} <ArrowRight size={18} />
                  </ProgressButton>
                ) : (
                  <p className="grid h-14 place-items-center rounded-2xl border border-dashed border-line text-[15px] font-semibold text-muted">
                    Pick a city to continue
                  </p>
                )}
              </div>
            </motion.section>
          ) : (
            <motion.section key="people" {...SLIDE} className="mt-8 md:mt-12">
              <button
                onClick={() => setStep(1)}
                className="group inline-flex items-center gap-1.5 rounded-full py-1 pr-2 text-[14px] font-semibold text-muted hover:text-ink"
              >
                <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Change city
              </button>
              <RevealText text="Follow a few regulars" className="mt-4 font-display text-[42px] leading-[1] md:text-[60px]" />
              <p className="mt-3 max-w-lg text-[15.5px] text-ink-soft md:text-[16.5px]">
                Their verdicts fill your Friends feed. These are the most trusted regulars in {city && cityName(city)}.
              </p>

              <div className="mt-8 flex items-center justify-between">
                <p className="tnum text-[14px] font-semibold text-muted">
                  Following{" "}
                  <motion.span key={following} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block text-ink">
                    {following}
                  </motion.span>{" "}
                  of {people.length}
                </p>
                <button
                  onClick={() => people.filter((u) => !data.follows.includes(u.id)).forEach((u) => toggleFollow(u.id))}
                  disabled={following === people.length}
                  className="rounded-full px-3.5 py-1.5 text-[14px] font-bold text-musttry-ink ring-1 ring-inset ring-gold/50 transition hover:bg-gold hover:text-on-gold disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-musttry-ink"
                >
                  Follow all
                </button>
              </div>

              <ul className="mt-4 space-y-3">
                {people.map((u, i) => (
                  <motion.li
                    key={u.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                    className="flex items-center gap-3.5 rounded-[22px] bg-card p-4 ring-1 ring-line transition-shadow hover:shadow-soft"
                  >
                    <Avatar user={u} size={50} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15.5px] font-bold">{u.name}</p>
                      <p className="truncate text-[13px] text-muted">{u.bio}</p>
                      <div className="mt-1.5">
                        <CredibilityBadge score={u.credibility} />
                      </div>
                    </div>
                    <FollowButton userId={u.id} size="sm" />
                  </motion.li>
                ))}
              </ul>

              <ProgressButton
                action={() => {}}
                onDone={() => {
                  finishOnboarding();
                  router.replace("/home");
                }}
                busyLabel="Building your feed"
                doneLabel="Ready"
                duration={700}
                className="mt-8 h-14 w-full rounded-2xl bg-gold text-[16.5px] font-bold text-on-gold shadow-soft"
              >
                Start exploring <ArrowRight size={18} />
              </ProgressButton>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
