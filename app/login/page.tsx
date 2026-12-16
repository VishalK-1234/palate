"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { PHOTOS } from "@/data/photos";
import { Logo } from "@/components/shell/Logo";
import { FallbackImg } from "@/components/spot/SpotPhoto";
import { Avatar } from "@/components/user/Avatar";
import { ThemeToggle } from "@/components/motion/ThemeToggle";
import { ProgressButton } from "@/components/motion/ProgressButton";

type Step = "phone" | "code" | "name";
const RESEND_SECONDS = 30;

// Three columns of dish photos that scroll forever, alternating direction
const COLUMNS = [
  [...PHOTOS.biryani.slice(0, 4), ...PHOTOS.chaat.slice(0, 3)],
  [...PHOTOS.southindian.slice(0, 4), ...PHOTOS.kebab.slice(0, 3)],
  [...PHOTOS.momos.slice(0, 3), ...PHOTOS.dessert.slice(0, 2), ...PHOTOS.seafood.slice(0, 2)],
];

function PhotoColumn({ ids, dir, speed }: { ids: number[]; dir: "up" | "down"; speed: number }) {
  const list = [...ids, ...ids]; // doubled so the loop is seamless
  return (
    <div className="relative h-full overflow-hidden">
      <div
        className="flex flex-col gap-3"
        style={{ animation: `marquee-${dir} ${speed}s linear infinite`, willChange: "transform" }}
      >
        {list.map((id, i) => (
          <div key={i} className="aspect-[4/5] w-full shrink-0 overflow-hidden rounded-[22px] bg-blush">
            <FallbackImg ids={[id]} width={420} eager={i < 3} className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LoginPage() {
  const { login } = useStore();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== "code" || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, seconds]);

  const pretty = phone.replace(/(\d{5})(\d{0,5})/, (_, a, b) => (b ? `${a} ${b}` : a));
  const code = digits.join("");

  const checkPhone = () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return false;
    }
    setError("");
    return true;
  };
  const toCode = () => {
    setStep("code");
    setSeconds(RESEND_SECONDS);
    setDigits(Array(6).fill(""));
    setTimeout(() => boxes.current[0]?.focus(), 80);
  };

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      const next = clean.slice(0, 6).split("");
      setDigits([...next, ...Array(6 - next.length).fill("")]);
      boxes.current[Math.min(next.length, 5)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) boxes.current[i + 1]?.focus();
  };

  const checkName = () => {
    if (name.trim().length < 2) {
      setError("Enter your name so friends can find you.");
      return false;
    }
    setError("");
    return true;
  };

  const fillDemo = () => {
    if (step === "phone") setPhone("9876543210");
    else if (step === "code") setDigits("482913".split(""));
    else setName("Aarav Sharma");
  };

  const field = "rounded-2xl bg-card ring-1 ring-inset ring-line transition-shadow focus-within:ring-2 focus-within:ring-gold";
  const primary = "h-14 w-full rounded-2xl bg-gold text-[16px] font-bold text-on-gold";

  return (
    <div className="grid min-h-[calc(100dvh-30px)] lg:grid-cols-[1.1fr_1fr]">
      {/* Photo wall */}
      <div className="relative h-[34vh] overflow-hidden bg-paper lg:h-auto">
        <div className="absolute inset-0 grid grid-cols-3 gap-3 px-3 lg:-rotate-6 lg:scale-125 lg:px-0">
          <PhotoColumn ids={COLUMNS[0]} dir="up" speed={46} />
          <PhotoColumn ids={COLUMNS[1]} dir="down" speed={54} />
          <PhotoColumn ids={COLUMNS[2]} dir="up" speed={50} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-paper/10 via-paper/30 to-paper lg:bg-gradient-to-r lg:from-black/10 lg:via-black/30 lg:to-paper" />
        <div className="absolute bottom-6 left-6 right-6 hidden lg:block">
          <p className="max-w-lg font-display text-[64px] leading-[0.92] text-white [text-shadow:0_4px_30px_rgb(0_0_0/0.4)]">
            Know what&apos;s worth it, and what to order.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="relative flex flex-col px-5 pb-10 pt-6 md:px-12 lg:justify-center">
        <div className="mb-8 flex items-center justify-between lg:absolute lg:inset-x-12 lg:top-8 lg:mb-0">
          <Logo />
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[14px] font-semibold text-muted hover:text-ink">
              About Palate
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[400px]">
          <AnimatePresence mode="wait" initial={false}>
            {step === "phone" && (
              <motion.form
                key="phone"
                initial={{ opacity: 0, x: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -24, filter: "blur(6px)" }}
                transition={{ duration: 0.3 }}
                onSubmit={(e) => e.preventDefault()}
              >
                <h1 className="font-display text-[40px] leading-[0.98]">Log in or sign up</h1>
                <p className="mt-2 text-[15.5px] text-muted">We&apos;ll text a 6-digit code to your phone. One account per number.</p>
                <label className="mt-8 block text-[13.5px] font-semibold text-ink-soft" htmlFor="phone">
                  Mobile number
                </label>
                <div className={`mt-2 flex h-14 items-center ${field} ${error ? "ring-okay" : ""}`}>
                  <span className="flex h-full items-center gap-1.5 border-r border-line pl-4 pr-3 text-[16px] font-semibold">
                    <span aria-hidden>🇮🇳</span> +91
                  </span>
                  <input
                    id="phone"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    autoFocus
                    value={pretty}
                    onChange={(e) => {
                      setError("");
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                    }}
                    placeholder="98765 43210"
                    className="tnum h-full min-w-0 flex-1 bg-transparent px-3 text-[18px] tracking-wide placeholder:text-muted/60 focus:outline-none"
                  />
                </div>
                {error && <p className="mt-2 text-[13.5px] font-semibold text-okay-ink">{error}</p>}
                <ProgressButton type="submit" action={checkPhone} busyLabel="Sending code" doneLabel="Code sent" onDone={toCode} className={`mt-5 ${primary}`}>
                  Continue
                </ProgressButton>
                <p className="mt-5 text-center text-[12.5px] leading-relaxed text-muted">
                  By continuing, you agree to Palate&apos;s Terms of Service and Privacy Policy.
                </p>
              </motion.form>
            )}

            {step === "code" && (
              <motion.form
                key="code"
                initial={{ opacity: 0, x: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -24, filter: "blur(6px)" }}
                transition={{ duration: 0.3 }}
                onSubmit={(e) => e.preventDefault()}
              >
                <button type="button" onClick={() => setStep("phone")} className="-ml-1 inline-flex items-center gap-1 text-[14px] font-semibold text-muted hover:text-ink">
                  <ArrowLeft size={16} /> Change number
                </button>
                <h1 className="mt-3 font-display text-[40px] leading-[0.98]">Enter the code</h1>
                <p className="mt-2 text-[15.5px] text-muted">
                  Sent to <b className="tnum text-ink">+91 {pretty}</b>
                </p>
                <div className="mt-8 grid grid-cols-6 gap-2" role="group" aria-label="6-digit code">
                  {digits.map((d, i) => (
                    <motion.input
                      key={i}
                      ref={(el) => {
                        boxes.current[i] = el;
                      }}
                      animate={{ scale: d ? [1, 1.08, 1] : 1 }}
                      transition={{ duration: 0.25 }}
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      aria-label={`Digit ${i + 1}`}
                      value={d}
                      maxLength={6}
                      onChange={(e) => setDigit(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !digits[i] && i > 0) boxes.current[i - 1]?.focus();
                      }}
                      className={`tnum h-14 w-full rounded-xl bg-card text-center font-display text-[26px] ring-1 ring-inset focus:outline-none focus:ring-2 focus:ring-gold ${d ? "ring-gold/60" : "ring-line"}`}
                    />
                  ))}
                </div>
                <ProgressButton
                  type="submit"
                  disabled={code.length !== 6}
                  action={() => code.length === 6}
                  busyLabel="Verifying"
                  doneLabel="Verified"
                  onDone={() => setStep("name")}
                  className={`mt-5 ${primary}`}
                >
                  Verify
                </ProgressButton>
                <p className="tnum mt-4 text-center text-[14px] text-muted">
                  {seconds > 0 ? (
                    <>Resend code in 0:{String(seconds).padStart(2, "0")}</>
                  ) : (
                    <button type="button" onClick={toCode} className="font-bold text-gold hover:underline">
                      Resend code
                    </button>
                  )}
                </p>
              </motion.form>
            )}

            {step === "name" && (
              <motion.form
                key="name"
                initial={{ opacity: 0, x: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -24, filter: "blur(6px)" }}
                transition={{ duration: 0.3 }}
                onSubmit={(e) => e.preventDefault()}
              >
                <p className="inline-flex items-center gap-1.5 rounded-full bg-getit/15 px-3 py-1 text-[13px] font-bold text-getit-ink">
                  <ShieldCheck size={15} /> Number verified
                </p>
                <h1 className="mt-4 font-display text-[40px] leading-[0.98]">What should we call you?</h1>
                <p className="mt-2 text-[15.5px] text-muted">Your name appears on your reviews and lists.</p>
                <div className="mt-8 flex items-center gap-4">
                  <motion.div key={name.trim().split(" ")[0] || "-"} initial={{ scale: 0.85, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 14 }}>
                    <Avatar user={{ id: "me", name: name.trim() || "?", initials: "" }} size={68} />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <label className="block text-[13.5px] font-semibold text-ink-soft" htmlFor="name">
                      Your name
                    </label>
                    <div className={`mt-2 h-13 ${field}`}>
                      <input
                        id="name"
                        autoFocus
                        autoComplete="name"
                        value={name}
                        maxLength={40}
                        onChange={(e) => {
                          setError("");
                          setName(e.target.value);
                        }}
                        placeholder="Aarav Sharma"
                        className="h-full w-full bg-transparent px-4 text-[17px] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
                {error && <p className="mt-2 text-[13.5px] font-semibold text-okay-ink">{error}</p>}
                <ProgressButton
                  type="submit"
                  action={checkName}
                  busyLabel="Setting up"
                  doneLabel={`Welcome, ${name.trim().split(" ")[0] || "friend"}`}
                  onDone={() => login(phone, name.trim().replace(/\s+/g, " "))}
                  className={`mt-6 ${primary}`}
                >
                  Continue
                </ProgressButton>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-10 rounded-2xl border border-dashed border-line px-4 py-3 text-[12.5px] text-muted">
            Prototype: no SMS is sent, and any valid number and 6-digit code work.{" "}
            <button type="button" onClick={fillDemo} className="font-bold text-gold hover:underline">
              Fill this step for me
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
