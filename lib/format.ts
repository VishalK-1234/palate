import type { Company, SpotType, VerifyMethod } from "./types";

export function rupees(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}

export function priceLevel(p: number): string {
  return "₹".repeat(p);
}

export const TYPE_LABEL: Record<SpotType, string> = {
  street: "Street food",
  cafe: "Café",
  qsr: "Quick service",
  casual: "Casual dining",
  premium: "Fine dining",
};

export const COMPANY_LABEL: Record<Company, string> = {
  solo: "Solo",
  date: "Date",
  family: "Family",
  group: "Group",
};

export const VERIFY_LABEL: Record<VerifyMethod, string> = {
  gps: "GPS check-in",
  qr: "Palate QR",
  upi: "UPI receipt",
};

export const DIET_LABEL = {
  veg: "Pure veg",
  nonveg: "Non-veg",
  both: "Veg & non-veg",
} as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function monthLabel(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  const full = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${full[m - 1]} ${y}`;
}

export function todayISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export function relativeDate(iso: string, now = new Date()): string {
  const then = new Date(iso + "T12:00:00");
  const days = Math.round((now.getTime() - then.getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.round(days / 7)} wk ago`;
  return shortDate(iso);
}

export function hoursLabel(open: string, close: string): string {
  const fmt = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const ap = h >= 12 && h < 24 ? "pm" : "am";
    const hh = h % 12 === 0 ? 12 : h % 12;
    return m ? `${hh}:${String(m).padStart(2, "0")} ${ap}` : `${hh} ${ap}`;
  };
  return `${fmt(open)} – ${fmt(close)}`;
}

export function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Spend-per-person ranges used by the price filter
export const SPEND_BUCKETS = [
  { id: "u200", label: "Under ₹200", min: 0, max: 199 },
  { id: "200-500", label: "₹200–500", min: 200, max: 500 },
  { id: "500-1000", label: "₹500–1,000", min: 501, max: 1000 },
  { id: "1000+", label: "₹1,000+", min: 1001, max: Infinity },
] as const;
export type SpendBucket = (typeof SPEND_BUCKETS)[number]["id"];

export function inBucket(spend: number, id: string): boolean {
  const b = SPEND_BUCKETS.find((x) => x.id === id);
  return !!b && spend >= b.min && spend <= b.max;
}
