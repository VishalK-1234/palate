/**
 * Seed data generator.
 *
 * Each spot is hand-written (name, area, menu, AI summary) with two "hints":
 *  - a spot profile (how the crowd feels about the place overall)
 *  - a hint per dish (star / good / ok / avoid)
 *
 * This file turns those hints into vote counts and reviews using a seeded random
 * generator, so the data is identical on every load (server and browser) and the
 * numbers on screen always agree with the reviews.
 */
import type {
  CityId,
  Company,
  CoverTone,
  Diet,
  Dish,
  Review,
  Spot,
  SpotType,
  User,
  Verdict,
  VerdictCounts,
  VerifyMethod,
} from "@/lib/types";
import { VERDICTS } from "@/lib/verdict";
import { KINDS, type KindId } from "./kinds";
import { nextPhoto } from "./photos";

export type Profile = "loved" | "solid" | "gem" | "mixed" | "meh";
export type DishHint = "star" | "good" | "ok" | "avoid";

export interface RawSpot {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  type: SpotType;
  cuisines: string[];
  price: 1 | 2 | 3 | 4;
  diet: Diet;
  hours: [string, string];
  avgSpend: number;
  emoji: string;
  tone: CoverTone;
  profile: Profile;
  reviews: number; // how many written reviews to generate (5–12)
  votes: number; // total base votes (ratings without a written review)
  trending?: boolean; // gets more recent reviews
  community?: boolean; // added by the community
  summary: string;
  occasions: string[];
  menu: [name: string, price: number, veg: boolean, hint: DishHint][];
  kind?: KindId; // decides the photo category
  address?: string;
}

// One-line spot: everything else comes from its kind
export type ShortSpot = [
  id: string,
  name: string,
  area: string,
  lat: number,
  lng: number,
  kind: KindId,
  price: 1 | 2 | 3 | 4,
  profile: Profile,
  votes: number,
  reviews: number,
  summary: string,
  extra?: { community?: boolean; trending?: boolean; diet?: Diet; hours?: [string, string]; cuisines?: string[] },
];

const PRICE_FACTOR = { 1: 1, 2: 1.6, 3: 2.4, 4: 3.6 } as const;
const SPEND = { 1: 140, 2: 380, 3: 850, 4: 2200 } as const;

export function fromShort(s: ShortSpot): RawSpot {
  const [id, name, area, lat, lng, kindId, price, profile, votes, reviews, summary, extra = {}] = s;
  const kind = KINDS[kindId];
  const rng = mulberry32(hash(id + ":menu"));
  const factor = PRICE_FACTOR[price] / PRICE_FACTOR[kind.basePrice];
  // Keep every star dish, then add a random mix of the rest
  const stars = kind.dishes.filter((d) => d[3] === "star");
  const rest = kind.dishes.filter((d) => d[3] !== "star").sort(() => rng() - 0.5);
  const count = Math.min(kind.dishes.length, 6 + Math.floor(rng() * 3));
  const picked = [...stars, ...rest.slice(0, Math.max(0, count - stars.length))];
  const menu = kind.dishes
    .filter((d) => picked.includes(d))
    .map(([n, p, veg, hint]) => [n, Math.max(10, Math.round((p * factor * (0.9 + rng() * 0.2)) / 10) * 10), veg, hint] as [string, number, boolean, DishHint]);
  return {
    id,
    name,
    area,
    lat,
    lng,
    type: kind.type,
    cuisines: extra.cuisines ?? kind.cuisines,
    price,
    diet: extra.diet ?? kind.diet,
    hours: extra.hours ?? kind.hours,
    avgSpend: Math.round((SPEND[price] * (0.8 + rng() * 0.4)) / 10) * 10,
    emoji: kind.emoji,
    tone: kind.tone,
    profile,
    reviews,
    votes,
    trending: extra.trending,
    community: extra.community,
    summary,
    occasions: kind.occasions,
    menu,
    kind: kindId,
  };
}

// ---------- fictional addresses ----------
const BUILDINGS = ["Sai Krupa", "Laxmi Niwas", "Shanti Kunj", "Ganesh Prasad", "Asha Deep", "Krishna Kutir", "Om Shree", "Vasant Vihar"];
const LANDMARKS = ["the bus stop", "metro station gate 2", "the old clock tower", "the vegetable market", "the post office", "the temple tank"];

function makeAddress(rng: Rng, city: CityId, area: string, type: SpotType): string {
  const n = between(rng, 2, 48);
  if (type === "street") return `Near ${pick(rng, LANDMARKS)}, ${area}`;
  switch (city) {
    case "hyderabad":
      return `${between(rng, 1, 9)}-${between(rng, 1, 12)}-${n}, Road No. ${between(rng, 1, 14)}, ${area}`;
    case "bengaluru":
      return `${n}, ${between(rng, 1, 12)}th Cross, ${between(rng, 1, 9)}th Main, ${area}`;
    case "mumbai":
      return `Shop ${n}, ${pick(rng, BUILDINGS)} Bldg, ${area}`;
    default:
      return `Shop ${n}, ${pick(rng, ["Central Market", "Shopping Complex", "Main Market", "Community Centre"])}, ${area}`;
  }
}

// Weights for [skip, okayish, getit, musttry]
const PROFILE_WEIGHTS: Record<Profile, number[]> = {
  loved: [4, 10, 40, 46],
  solid: [6, 17, 52, 25],
  gem: [3, 7, 32, 58],
  mixed: [15, 30, 38, 17],
  meh: [28, 40, 24, 8],
};

const DISH_WEIGHTS: Record<DishHint, number[]> = {
  star: [2, 5, 33, 60],
  good: [5, 15, 56, 24],
  ok: [14, 44, 34, 8],
  avoid: [50, 32, 14, 4],
};

// ---------- seeded random ----------
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

function pickWeighted<T>(rng: Rng, items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function pick<T>(rng: Rng, items: T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function between(rng: Rng, min: number, max: number): number {
  return Math.round(min + rng() * (max - min));
}

// Split a total into the 4 verdicts following weights, with a little noise
function splitVotes(rng: Rng, total: number, weights: number[]): VerdictCounts {
  const noisy = weights.map((w) => w * (0.8 + rng() * 0.4));
  const sum = noisy.reduce((a, b) => a + b, 0);
  const counts = noisy.map((w) => Math.floor((w / sum) * total));
  let left = total - counts.reduce((a, b) => a + b, 0);
  let i = 2;
  while (left > 0) {
    counts[i % 4] += 1;
    left--;
    i++;
  }
  return { skip: counts[0], okayish: counts[1], getit: counts[2], musttry: counts[3] };
}

// Nudge a dish verdict toward the reviewer's overall mood
function blend(dish: number[], overall: Verdict): number[] {
  const idx = VERDICTS.indexOf(overall);
  return dish.map((w, i) => w * (i === idx ? 1.8 : Math.abs(i - idx) === 1 ? 1.2 : 0.7));
}

// ---------- text pools ----------
const REVIEW_TEXT: Record<Verdict, string[]> = {
  musttry: [
    "Came for the {d} and I'm already planning the next visit.",
    "The {d} alone is worth crossing the city for.",
    "Everything we ordered was spot on, but the {d} is the reason to come.",
    "Third visit this month. The {d} hasn't dropped a level once.",
    "Took my parents here and even my dad stopped talking during the {d}.",
    "Honestly one of the best plates I've had this year. Get the {d}.",
    "Unreal value. The {d} would cost double anywhere else.",
    "If you only order one thing, make it the {d}.",
  ],
  getit: [
    "Solid spot. The {d} was the highlight, rest was good too.",
    "Good food, fair prices. Order the {d} and you won't regret it.",
    "Not life-changing but very reliable. The {d} was well done.",
    "Reliable choice when you're nearby. Liked the {d} most.",
    "Service was quick and the {d} was hot and fresh.",
    "Worth it for the {d}. Would come back with friends.",
    "Good portions, consistent taste. The {d} is a safe bet.",
  ],
  okayish: [
    "It was fine. The {d} was decent, nothing I'd queue for.",
    "Mixed bag. The {d} was okay, the rest felt rushed.",
    "Overhyped a bit. The {d} was alright but a little pricey.",
    "Decent if you're in the area, not worth a special trip.",
    "The {d} was okay-ish. Expected more after all the buzz.",
  ],
  skip: [
    "Didn't work for me. The {d} was cold by the time it came.",
    "Long wait, and the {d} wasn't worth it.",
    "Way too oily. Skip the {d}.",
    "Prices went up, quality went down. Disappointed with the {d}.",
  ],
};

const DISH_NOTE: Record<Verdict, string[]> = {
  musttry: [
    "Order two, trust me",
    "Best version in the city",
    "Perfectly spiced",
    "Don't share this one",
    "Worth the wait",
    "Melt-in-the-mouth",
    "Generous portion",
  ],
  getit: [
    "Fresh and hot",
    "Good, not great",
    "Solid every time",
    "Nice balance of spice",
    "Good value",
    "Pairs well with the mains",
  ],
  okayish: ["A bit bland", "Slightly overpriced", "Fine, nothing special", "Too sweet for me", "Could be crispier"],
  skip: ["Too oily", "Arrived cold", "Very salty", "Not worth the price", "Tasted reheated"],
};

const COMPANY_BY_TYPE: Record<SpotType, number[]> = {
  // solo, date, family, group
  street: [45, 15, 10, 30],
  cafe: [35, 35, 10, 20],
  qsr: [40, 15, 20, 25],
  casual: [10, 25, 35, 30],
  premium: [5, 50, 20, 25],
};
const COMPANIES: Company[] = ["solo", "date", "family", "group"];
const METHODS: VerifyMethod[] = ["gps", "qr", "upi"];

// Seed dates run Aug–Dec 2026. DEMO_LATEST is the newest seed date.
export const DEMO_LATEST = "2026-12-12";
const START = Date.UTC(2026, 7, 1);
const END = Date.UTC(2026, 11, 12);
const RECENT_START = Date.UTC(2026, 10, 24);

function dateBetween(rng: Rng, from: number, to: number): string {
  const t = from + rng() * (to - from);
  return new Date(t).toISOString().slice(0, 10);
}

// ---------- builders ----------
export function buildSpot(raw: RawSpot, city: CityId): Spot {
  const rng = mulberry32(hash(raw.id));
  const menu: Dish[] = raw.menu.map(([name, price, veg, hint], i) => {
    const dishTotal = Math.round(raw.votes * (0.12 + rng() * 0.3) * (hint === "star" ? 1.4 : 1));
    return {
      id: `${raw.id}-d${i + 1}`,
      name,
      price,
      veg,
      votes: splitVotes(rng, Math.max(dishTotal, 6), DISH_WEIGHTS[hint]),
    };
  });
  return {
    id: raw.id,
    name: raw.name,
    city,
    area: raw.area,
    lat: raw.lat,
    lng: raw.lng,
    type: raw.type,
    cuisines: raw.cuisines,
    price: raw.price,
    diet: raw.diet,
    hours: { open: raw.hours[0], close: raw.hours[1] },
    avgSpend: raw.avgSpend,
    address: raw.address ?? makeAddress(rng, city, raw.area, raw.type),
    cover: { emoji: raw.emoji, tone: raw.tone },
    photo: raw.kind ? nextPhoto(KINDS[raw.kind].photo) : null,
    photoCat: raw.kind ? KINDS[raw.kind].photo : undefined,
    votes: splitVotes(rng, raw.votes, PROFILE_WEIGHTS[raw.profile]),
    verifiedVisits: Math.round(raw.votes * (0.45 + rng() * 0.25)),
    aiSummary: raw.summary,
    menu,
    occasions: raw.occasions,
    communityAdded: !!raw.community,
  };
}

export function buildReviews(raw: RawSpot, spot: Spot, cityUsers: User[]): Review[] {
  const rng = mulberry32(hash(raw.id + ":reviews"));
  const hints = new Map(raw.menu.map(([name, , , hint]) => [name, hint]));
  const reviews: Review[] = [];

  // Prefer different reviewers; regulars may visit twice when the city runs out
  const pool = [...cityUsers].sort(() => rng() - 0.5);

  for (let i = 0; i < raw.reviews; i++) {
    const user = pool[i % pool.length];
    const verdict = pickWeighted(rng, VERDICTS, PROFILE_WEIGHTS[raw.profile]);

    // 1–3 dishes, stars more likely to be ordered
    const dishCount = Math.min(spot.menu.length, between(rng, 1, 3));
    const chosen: Dish[] = [];
    while (chosen.length < dishCount) {
      const d = pickWeighted(
        rng,
        spot.menu,
        spot.menu.map((m) => {
          const h = hints.get(m.name);
          return h === "star" ? 8 : h === "good" ? 4 : h === "ok" ? 2 : 1;
        }),
      );
      if (!chosen.includes(d)) chosen.push(d);
    }

    const dishes = chosen.map((d) => {
      const v = pickWeighted(rng, VERDICTS, blend(DISH_WEIGHTS[hints.get(d.name) ?? "ok"], verdict));
      return {
        dishId: d.id,
        name: d.name,
        verdict: v,
        note: rng() < 0.75 ? pick(rng, DISH_NOTE[v]) : undefined,
      };
    });

    // A happy visit always has at least one dish the reviewer liked
    if ((verdict === "musttry" || verdict === "getit") && !dishes.some((d) => d.verdict === "musttry" || d.verdict === "getit")) {
      dishes[0].verdict = verdict;
      dishes[0].note = pick(rng, DISH_NOTE[verdict]);
    }

    // Recommended order: the best-rated dishes from this visit (1 or 2)
    const ranked = [...dishes].sort((a, b) => VERDICTS.indexOf(b.verdict) - VERDICTS.indexOf(a.verdict));
    const best = ranked.filter((d) => d.verdict === "musttry" || d.verdict === "getit");
    const recommendedOrder = (best.length ? best : ranked).slice(0, rng() < 0.45 ? 2 : 1).map((d) => d.dishId);

    const highlight = ranked[0];
    const text = pick(rng, REVIEW_TEXT[verdict]).replace("{d}", highlight.name.toLowerCase());

    const recent = raw.trending ? rng() < 0.6 : rng() < 0.12;
    reviews.push({
      id: `${raw.id}-r${i + 1}`,
      spotId: raw.id,
      userId: user.id,
      date: recent ? dateBetween(rng, RECENT_START, END) : dateBetween(rng, START, END),
      verdict,
      text,
      dishes,
      recommendedOrder,
      spendPerPerson: Math.round((raw.avgSpend * (0.75 + rng() * 0.5)) / 10) * 10,
      company: pickWeighted(rng, COMPANIES, COMPANY_BY_TYPE[raw.type]),
      verified: rng() < 0.72 ? pick(rng, METHODS) : null,
      likes: Math.round((user.credibility / 100) * between(rng, 4, 60)),
    });
  }
  return reviews;
}

// Hand-picked visits for the demo user so the diary isn't empty
export function buildMyVisit(
  spot: Spot,
  verdict: Verdict,
  date: string,
  company: Company,
  dishPicks: [index: number, v: Verdict, note?: string][],
  text: string,
): Review {
  const dishes = dishPicks.map(([i, v, note]) => ({
    dishId: spot.menu[i].id,
    name: spot.menu[i].name,
    verdict: v,
    note,
  }));
  const best = dishes.filter((d) => d.verdict === "musttry" || d.verdict === "getit");
  return {
    id: `${spot.id}-me-${date}`,
    spotId: spot.id,
    userId: "me",
    date,
    verdict,
    text,
    dishes,
    recommendedOrder: (best.length ? best : dishes).slice(0, 2).map((d) => d.dishId),
    spendPerPerson: Math.round(spot.avgSpend / 10) * 10,
    company,
    verified: "gps",
    likes: 3,
  };
}
