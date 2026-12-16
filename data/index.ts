import type { CityId, Review, Spot, User } from "@/lib/types";
import { buildMyVisit, buildReviews, buildSpot, fromShort, type RawSpot } from "./generate";
import type { KindId } from "./kinds";
import { MORE_BENGALURU, MORE_HYDERABAD, MORE_MUMBAI, MORE_NOIDA } from "./spots-more";
import { HYDERABAD } from "./spots-hyderabad";
import { BENGALURU } from "./spots-bengaluru";
import { MUMBAI } from "./spots-mumbai";
import { NOIDA } from "./spots-noida";
import { ME, USERS } from "./users";

export { LISTS } from "./lists";
export { CITIES, cityName, getCity } from "./cities";
export { ME, USERS } from "./users";
export { DEMO_LATEST } from "./generate";
export { photoUrl } from "./photos";

// Photo category for the 40 original hand-written spots
const ORIGINAL_KIND: Record<string, KindId> = {
  "hyd-01": "biryani", "hyd-02": "irani", "hyd-03": "streetsnack", "hyd-04": "premium", "hyd-05": "tiffin",
  "hyd-06": "kebab", "hyd-07": "bakery", "hyd-08": "deccani", "hyd-09": "burger", "hyd-10": "meals",
  "blr-01": "tiffin", "blr-02": "bar", "blr-03": "chaat", "blr-04": "seafood", "blr-05": "bakery",
  "blr-06": "thali", "blr-07": "sushi", "blr-08": "momos", "blr-09": "biryani", "blr-10": "dessert",
  "bom-01": "streetsnack", "bom-02": "seafood", "bom-03": "kebab", "bom-04": "tiffin", "bom-05": "bar",
  "bom-06": "pavbhaji", "bom-07": "dessert", "bom-08": "cafe", "bom-09": "chaat", "bom-10": "rolls",
  "noi-01": "punjabi", "noi-02": "paratha", "noi-03": "momos", "noi-04": "rolls", "noi-05": "premium",
  "noi-06": "cafe", "noi-07": "dhaba", "noi-08": "biryani", "noi-09": "tiffin", "noi-10": "chaat",
};

const withKind = (list: RawSpot[]) => list.map((r) => ({ ...r, kind: ORIGINAL_KIND[r.id] }));

const RAW: [CityId, RawSpot[]][] = [
  ["hyderabad", [...withKind(HYDERABAD), ...MORE_HYDERABAD.map(fromShort)]],
  ["bengaluru", [...withKind(BENGALURU), ...MORE_BENGALURU.map(fromShort)]],
  ["mumbai", [...withKind(MUMBAI), ...MORE_MUMBAI.map(fromShort)]],
  ["noida", [...withKind(NOIDA), ...MORE_NOIDA.map(fromShort)]],
];

const spots: Spot[] = [];
const reviews: Review[] = [];

for (const [city, raws] of RAW) {
  // Reviewers: people from this city plus the one traveller who eats everywhere
  const cityUsers = USERS.filter((u) => u.city === city || u.id === "u24");
  for (const raw of raws) {
    const spot = buildSpot(raw, city);
    spots.push(spot);
    reviews.push(...buildReviews(raw, spot, cityUsers));
  }
}

const byId = (id: string) => spots.find((s) => s.id === id)!;

// The demo user's own seeded visits (so the food diary isn't empty)
reviews.push(
  buildMyVisit(byId("hyd-01"), "musttry", "2026-12-06", "group", [[0, "musttry", "Worth every rupee"], [5, "musttry"], [9, "skip", "Skip it, order more biryani"]], "Mutton dum biryani lived up to the hype. Ordering two next time."),
  buildMyVisit(byId("hyd-02"), "getit", "2026-11-22", "solo", [[0, "musttry"], [1, "getit"], [8, "okayish", "Too sweet"]], "Perfect slow Sunday morning. Chai and biscuits, nothing else needed."),
  buildMyVisit(byId("hyd-05"), "musttry", "2026-11-09", "family", [[0, "musttry", "Crispy and fiery"], [1, "getit"]], "Ghee karam dosa is now my weekend default."),
  buildMyVisit(byId("hyd-09"), "okayish", "2026-10-18", "group", [[0, "getit"], [6, "skip", "Soggy"]], "Fine for a late-night fix, nothing more."),
  buildMyVisit(byId("blr-01"), "musttry", "2026-09-27", "solo", [[0, "musttry", "Butter overload, in a good way"], [2, "musttry"]], "Queued 25 minutes and would do it again."),
  buildMyVisit(byId("blr-04"), "getit", "2026-09-26", "date", [[0, "musttry"], [2, "getit"], [8, "okayish"]], "Chicken ghee roast with neer dosa is the combo. Veg options are thin."),
  buildMyVisit(byId("bom-03"), "musttry", "2026-08-15", "group", [[0, "musttry"], [2, "musttry", "Save room for this"]], "Midnight food walk, best stop of the night."),
  buildMyVisit(byId("noi-04"), "getit", "2026-08-02", "solo", [[0, "musttry"], [6, "okayish"]], "Seekh roll for the drive home. Paneer roll was average."),
);

export const SPOTS: Spot[] = spots;
export const REVIEWS: Review[] = reviews;
export const ALL_USERS: User[] = [ME, ...USERS];

export function getUser(id: string): User | undefined {
  return ALL_USERS.find((u) => u.id === id);
}
