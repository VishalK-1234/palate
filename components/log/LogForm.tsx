"use client";

import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Check, ChevronDown, Loader2, MapPin, Plus, QrCode, Share2, Smartphone, Star, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { COMPANY_LABEL, rupees, slug, todayISO } from "@/lib/format";
import type { Company, DishVerdict, Review, Spot, Verdict, VerifyMethod } from "@/lib/types";
import { VERDICT_LABEL } from "@/lib/verdict";
import { VerdictPicker } from "@/components/verdict/VerdictPicker";
import { VerdictChip } from "@/components/verdict/VerdictChip";
import { VegMark } from "@/components/spot/DishRanking";
import { ProgressButton } from "@/components/motion/ProgressButton";
import { motion } from "motion/react";

interface Picked {
  dishId: string;
  name: string;
  verdict: Verdict | null;
  note: string;
}

const VERIFY: { id: VerifyMethod; label: string; icon: typeof MapPin; working: string }[] = [
  { id: "gps", label: "GPS", icon: MapPin, working: "Checking location…" },
  { id: "qr", label: "Scan QR", icon: QrCode, working: "Reading QR…" },
  { id: "upi", label: "UPI receipt", icon: Smartphone, working: "Matching payment…" },
];

export function LogForm({ spot, onDone }: { spot: Spot; onDone?: () => void }) {
  const { data, addVisit } = useStore();
  const [date, setDate] = useState(todayISO());
  const [company, setCompany] = useState<Company>("solo");
  const [verdict, setVerdict] = useState<Verdict | null>(data.quickVerdicts[spot.id] ?? null);
  const [showDishes, setShowDishes] = useState(true);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [newDish, setNewDish] = useState("");
  const [recommended, setRecommended] = useState<string[]>([]);
  const [spend, setSpend] = useState(String(spot.avgSpend));
  const [text, setText] = useState("");
  const [verify, setVerify] = useState<{ method: VerifyMethod; done: boolean } | null>(null);
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState<Review | null>(null);

  const toggleDish = (dishId: string, name: string) => {
    setPicked((p) => (p.some((x) => x.dishId === dishId) ? p.filter((x) => x.dishId !== dishId) : [...p, { dishId, name, verdict: null, note: "" }]));
    setRecommended((r) => r.filter((x) => x !== dishId));
  };

  const addNewDish = () => {
    const name = newDish.trim();
    if (!name) return;
    const dishId = `${spot.id}-new-${slug(name)}`;
    if (!picked.some((p) => p.dishId === dishId)) setPicked((p) => [...p, { dishId, name, verdict: null, note: "" }]);
    setNewDish("");
  };

  const setDish = (dishId: string, patch: Partial<Picked>) => setPicked((p) => p.map((x) => (x.dishId === dishId ? { ...x, ...patch } : x)));

  const runVerify = (method: VerifyMethod) => {
    setVerify({ method, done: false });
    setTimeout(() => setVerify({ method, done: true }), 1300);
  };

  const dishesMissingVerdict = picked.some((p) => !p.verdict);
  const valid = !!verdict && !dishesMissingVerdict && Number(spend) > 0;

  const check = () => {
    setTried(true);
    if (!valid || !verdict) return false;
  };

  const save = () => {
    if (!valid || !verdict) return;
    const rated = picked.filter((p) => p.verdict);
    const order = recommended.length
      ? recommended
      : rated.filter((p) => p.verdict === "musttry" || p.verdict === "getit").slice(0, 2).map((p) => p.dishId);
    const review: Review = {
      id: `local-${Date.now()}`,
      spotId: spot.id,
      userId: "me",
      date,
      verdict,
      text: text.trim() || `${VERDICT_LABEL[verdict]}.`,
      dishes: rated.map((p): DishVerdict => ({ dishId: p.dishId, name: p.name, verdict: p.verdict!, note: p.note.trim() || undefined })),
      recommendedOrder: order,
      spendPerPerson: Number(spend),
      company,
      verified: verify?.done ? verify.method : null,
      likes: 0,
    };
    addVisit(review);
    setSaved(review);
  };

  if (saved)
    return (
      <div className="py-6 text-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          className="relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-getit/15 text-getit-ink"
        >
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full ring-2 ring-getit"
            initial={{ scale: 1, opacity: 0.7 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
          />
          <svg viewBox="0 0 24 24" width={36} height={36} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1], delay: 0.12 }}
            />
          </svg>
        </motion.div>
        <h3 className="mt-4 font-display text-[30px] leading-none">Logged</h3>
        <p className="mt-2 text-[15px] text-ink-soft">
          {spot.name} is in your diary, and your verdict adds one vote to its meter.
        </p>
        <div className="mt-3 flex justify-center">
          <VerdictChip verdict={saved.verdict} size="lg" />
        </div>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Link
            href={`/share?id=${spot.id}`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-musttry text-[15px] font-bold text-on-gold"
          >
            <Share2 size={18} /> Share verdict card
          </Link>
          {onDone ? (
            <button onClick={onDone} className="h-12 rounded-2xl text-[15px] font-bold ring-1 ring-inset ring-line hover:bg-blush">
              Done
            </button>
          ) : (
            <Link href={`/spot?id=${spot.id}`} className="inline-flex h-12 items-center justify-center rounded-2xl text-[15px] font-bold ring-1 ring-inset ring-line hover:bg-blush">
              Go to {spot.name}
            </Link>
          )}
        </div>
      </div>
    );

  const label = "mb-2 block text-[14px] font-bold";
  const input = "h-11 w-full rounded-xl bg-card px-3.5 text-[15px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-gold";

  return (
    <div className="space-y-5">
      {/* Verdict first: it's the one required thing */}
      <section>
        <span className={label}>
          Your verdict {tried && !verdict && <span className="font-semibold text-[#b42318]">· pick one</span>}
        </span>
        <VerdictPicker label="Your verdict" value={verdict} onChange={setVerdict} size="big" />
      </section>

      <section className="grid gap-3 sm:grid-cols-[170px_1fr]">
        <div>
          <span className={label}>Date</span>
          <input type="date" aria-label="Date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} className={input} />
        </div>
        <div>
          <span className={label}>Who with</span>
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.keys(COMPANY_LABEL) as Company[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCompany(c)}
                aria-pressed={company === c}
                className={`h-11 rounded-xl text-[14px] font-bold ring-1 ring-inset ${company === c ? "bg-ink text-paper ring-ink" : "ring-line hover:bg-blush"}`}
              >
                {COMPANY_LABEL[c]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <button type="button" onClick={() => setShowDishes((v) => !v)} className="flex w-full items-center justify-between">
          <span className="text-[14px] font-bold">
            What did you order? <span className="font-normal text-muted">Optional, but it&apos;s what helps others most</span>
          </span>
          <ChevronDown size={18} className={`shrink-0 transition-transform ${showDishes ? "rotate-180" : ""}`} />
        </button>
        {showDishes && (
          <div className="mt-3">
            <div className="flex flex-wrap gap-2">
              {spot.menu.map((d) => {
                const on = picked.some((p) => p.dishId === d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDish(d.id, d.name)}
                    aria-pressed={on}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-semibold ring-1 ring-inset transition-colors ${
                      on ? "bg-ink text-paper ring-ink" : "ring-line hover:bg-blush"
                    }`}
                  >
                    {on ? <Check size={14} /> : <VegMark veg={d.veg} />}
                    {d.name}
                    <span className={on ? "opacity-70" : "text-muted"}>{rupees(d.price)}</span>
                  </button>
                );
              })}
            </div>
            <form
              className="mt-2.5 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addNewDish();
              }}
            >
              <input value={newDish} onChange={(e) => setNewDish(e.target.value)} placeholder="Not on the menu? Add a dish" className={input} />
              <button type="submit" className="h-11 shrink-0 rounded-xl px-3.5 ring-1 ring-inset ring-line" aria-label="Add dish">
                <Plus size={18} />
              </button>
            </form>

            {picked.length > 0 && (
              <ul className="mt-4 space-y-2.5">
                {picked.map((p) => {
                  const rec = recommended.includes(p.dishId);
                  return (
                    <li key={p.dishId} className="animate-rise rounded-2xl bg-paper/70 p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="min-w-0 truncate text-[15px] font-bold">{p.name}</p>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setRecommended((r) => (rec ? r.filter((x) => x !== p.dishId) : [...r, p.dishId]))}
                            aria-pressed={rec}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-bold ${
                              rec ? "bg-musttry text-on-gold" : "text-muted ring-1 ring-inset ring-line"
                            }`}
                          >
                            <Star size={13} fill={rec ? "currentColor" : "none"} /> My order
                          </button>
                          <button type="button" onClick={() => toggleDish(p.dishId, p.name)} className="rounded-full p-1 text-muted hover:bg-blush" aria-label={`Remove ${p.name}`}>
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                      <VerdictPicker label={`Verdict for ${p.name}`} value={p.verdict} onChange={(v) => setDish(p.dishId, { verdict: v })} />
                      {tried && !p.verdict && <p className="mt-1 text-[12.5px] font-semibold text-[#b42318]">Rate this dish or remove it</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </section>

      <section>
        <span className={label}>Your review</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="What should people know? (optional)"
          className="w-full rounded-xl bg-card px-3.5 py-2.5 text-[15px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-gold"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-[170px_1fr]">
        <div>
          <span className={label}>Spend per person</span>
          <div className="flex h-11 items-center rounded-xl ring-1 ring-inset ring-line focus-within:ring-2 focus-within:ring-gold">
            <span className="pl-3.5 pr-1 font-semibold text-muted">₹</span>
            <input
              inputMode="numeric"
              aria-label="Spend per person in rupees"
              value={spend}
              onChange={(e) => setSpend(e.target.value.replace(/\D/g, ""))}
              className="h-full w-full bg-transparent pr-3 text-[15px] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <span className={label}>
            Verify your visit <span className="font-normal text-muted">· verified reviews count for more</span>
          </span>
          {verify?.done ? (
            <div className="flex h-11 items-center gap-2 rounded-xl bg-getit/10 px-3.5 text-[14px] font-bold text-getit-ink">
              <BadgeCheck size={18} /> Verified visit
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {VERIFY.map((v) => {
                const busy = verify?.method === v.id;
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={!!verify}
                    onClick={() => runVerify(v.id)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold ring-1 ring-inset ring-line hover:bg-blush disabled:opacity-60"
                  >
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <Icon size={16} />}
                    <span className="truncate">{busy ? v.working : v.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-1 bg-card px-1 pb-1 pt-2">
        <ProgressButton
          action={check}
          onDone={save}
          busyLabel="Saving"
          doneLabel="Saved"
          duration={700}
          className="h-13 w-full rounded-2xl bg-gold text-[16px] font-bold text-on-gold shadow-soft"
        >
          Save to diary
        </ProgressButton>
        {tried && !valid && (
          <p className="mt-1.5 text-center text-[13px] font-semibold text-[#b42318]">
            {!verdict ? "Pick your verdict first." : "Rate each dish you added, or remove it."}
          </p>
        )}
      </div>
    </div>
  );
}
