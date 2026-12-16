import type { Verdict, VerdictCounts } from "./types";

// Order used everywhere: worst → best (the meter reads left to right)
export const VERDICTS: Verdict[] = ["skip", "okayish", "getit", "musttry"];

export const VERDICT_LABEL: Record<Verdict, string> = {
  skip: "Skip",
  okayish: "Okay-ish",
  getit: "Get It",
  musttry: "Must Try",
};

// Tailwind classes per verdict. Colours are CSS variables in app/globals.css (dark and light themes).
// `on` is the text colour for a solid fill: dark text on gold, green and orange, light text on grey.
export const VERDICT_STYLE: Record<
  Verdict,
  { bar: string; chip: string; dot: string; text: string; on: string; hex: string }
> = {
  skip: {
    bar: "bg-skip",
    chip: "bg-skip/18 text-skip-ink ring-skip/35",
    dot: "bg-skip",
    text: "text-skip-ink",
    on: "text-white",
    hex: "#737985",
  },
  okayish: {
    bar: "bg-okay",
    chip: "bg-okay/16 text-okay-ink ring-okay/35",
    dot: "bg-okay",
    text: "text-okay-ink",
    on: "text-[#2a1104]",
    hex: "#e07a3f",
  },
  getit: {
    bar: "bg-getit",
    chip: "bg-getit/15 text-getit-ink ring-getit/35",
    dot: "bg-getit",
    text: "text-getit-ink",
    on: "text-[#04210f]",
    hex: "#38b373",
  },
  musttry: {
    bar: "bg-musttry",
    chip: "bg-musttry/16 text-musttry-ink ring-musttry/40",
    dot: "bg-musttry",
    text: "text-musttry-ink",
    on: "text-on-gold",
    hex: "#f2b33d",
  },
};

export function emptyCounts(): VerdictCounts {
  return { skip: 0, okayish: 0, getit: 0, musttry: 0 };
}

export function addCounts(a: VerdictCounts, b: VerdictCounts): VerdictCounts {
  return {
    skip: a.skip + b.skip,
    okayish: a.okayish + b.okayish,
    getit: a.getit + b.getit,
    musttry: a.musttry + b.musttry,
  };
}

export function totalVotes(c: VerdictCounts): number {
  return c.skip + c.okayish + c.getit + c.musttry;
}

// Whole-number percentages that always add up to 100 (largest remainder method)
export function percentages(c: VerdictCounts): Record<Verdict, number> {
  const total = totalVotes(c);
  const out = { skip: 0, okayish: 0, getit: 0, musttry: 0 };
  if (total === 0) return out;
  const raw = VERDICTS.map((v) => ({ v, exact: (c[v] / total) * 100 }));
  let used = 0;
  raw.forEach((r) => {
    out[r.v] = Math.floor(r.exact);
    used += out[r.v];
  });
  raw
    .sort((a, b) => (b.exact % 1) - (a.exact % 1))
    .slice(0, 100 - used)
    .forEach((r) => (out[r.v] += 1));
  return out;
}

export function topVerdict(c: VerdictCounts): Verdict | null {
  if (totalVotes(c) === 0) return null;
  return [...VERDICTS].sort((a, b) => c[b] - c[a] || VERDICTS.indexOf(b) - VERDICTS.indexOf(a))[0];
}

// Share of votes that are Get It or Must Try (0–1)
export function lovedShare(c: VerdictCounts): number {
  const t = totalVotes(c);
  return t === 0 ? 0 : (c.getit + c.musttry) / t;
}

export function skipShare(c: VerdictCounts): number {
  const t = totalVotes(c);
  return t === 0 ? 0 : (c.skip + c.okayish) / t;
}

export function countOne(v: Verdict): VerdictCounts {
  const c = emptyCounts();
  c[v] = 1;
  return c;
}
