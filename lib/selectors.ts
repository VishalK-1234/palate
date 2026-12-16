/**
 * All of Palate's rules live here: merging seed data with what the user saved,
 * vote splits, dish rankings, top reviewers, hidden gems, trending, open now,
 * search, dish pages and taste match. Plain functions, no magic.
 */
import { DEMO_LATEST, LISTS, REVIEWS, SPOTS, USERS, getUser } from "@/data";
import type { CityId, Dish, LocalData, Review, Spot, SpotList, User, Verdict, VerdictCounts } from "./types";
import { VERDICTS, addCounts, countOne, lovedShare, percentages, skipShare, totalVotes } from "./verdict";

// ---------- merged data ----------
export function allSpots(local: LocalData): Spot[] {
  return [...SPOTS, ...local.spots];
}

export function allReviews(local: LocalData): Review[] {
  return [...REVIEWS, ...local.visits];
}

export function findSpot(local: LocalData, id: string): Spot | undefined {
  return allSpots(local).find((s) => s.id === id);
}

export function allLists(local: LocalData): SpotList[] {
  return [...local.lists, ...LISTS];
}

export function byDateDesc(a: Review, b: Review): number {
  return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
}

export function reviewsForSpot(local: LocalData, spotId: string): Review[] {
  return allReviews(local)
    .filter((r) => r.spotId === spotId)
    .sort(byDateDesc);
}

export function reviewsByUser(local: LocalData, userId: string): Review[] {
  return allReviews(local)
    .filter((r) => r.userId === userId)
    .sort(byDateDesc);
}

export function reviewLikes(local: LocalData, r: Review): number {
  return r.likes + (local.likedReviews.includes(r.id) ? 1 : 0);
}

// ---------- social ----------
export function isFollowing(local: LocalData, userId: string): boolean {
  return local.follows.includes(userId);
}

export function followerCount(local: LocalData, user: User): number {
  return user.followers + (isFollowing(local, user.id) ? 1 : 0);
}

export function suggestedUsers(local: LocalData, city: CityId, limit = 8): User[] {
  return USERS.filter((u) => (u.city === city || u.id === "u24") && u.id !== "me")
    .sort((a, b) => b.credibility - a.credibility)
    .slice(0, limit);
}

export function friendsActivity(local: LocalData, limit = 40): Review[] {
  return allReviews(local)
    .filter((r) => local.follows.includes(r.userId))
    .sort(byDateDesc)
    .slice(0, limit);
}

// ---------- verdicts ----------
// The user's own verdict on a spot: their latest logged visit, else their one-tap verdict
export function myVerdict(local: LocalData, spotId: string): Verdict | null {
  const visit = allReviews(local)
    .filter((r) => r.userId === "me" && r.spotId === spotId)
    .sort(byDateDesc)[0];
  return visit?.verdict ?? local.quickVerdicts[spotId] ?? null;
}

// Spot split = base votes + every written review + the user's one-tap verdict
export function spotVotes(spot: Spot, reviews: Review[], quick?: Verdict | null): VerdictCounts {
  const base = reviews.reduce((acc, r) => addCounts(acc, countOne(r.verdict)), { ...spot.votes });
  return quick ? addCounts(base, countOne(quick)) : base;
}

export function verifiedCount(spot: Spot, reviews: Review[]): number {
  return spot.verifiedVisits + reviews.filter((r) => r.verified).length;
}

export interface DishStat {
  id: string;
  name: string;
  price?: number;
  veg: boolean;
  votes: VerdictCounts;
  loved: number; // share of Get It + Must Try (0–1)
  skip: number; // share of Skip + Okay-ish (0–1)
}

// Every dish with base votes + per-dish verdicts from reviews.
// Dishes users added that aren't on the menu show up too.
export function dishStats(spot: Spot, reviews: Review[]): DishStat[] {
  const map = new Map<string, DishStat>();
  spot.menu.forEach((d: Dish) =>
    map.set(d.id, { id: d.id, name: d.name, price: d.price, veg: d.veg, votes: { ...d.votes }, loved: 0, skip: 0 }),
  );
  reviews.forEach((r) =>
    r.dishes.forEach((dv) => {
      const existing = map.get(dv.dishId);
      if (existing) existing.votes = addCounts(existing.votes, countOne(dv.verdict));
      else
        map.set(dv.dishId, {
          id: dv.dishId,
          name: dv.name,
          veg: spot.diet === "veg",
          votes: countOne(dv.verdict),
          loved: 0,
          skip: 0,
        });
    }),
  );
  return [...map.values()].map((d) => ({ ...d, loved: lovedShare(d.votes), skip: skipShare(d.votes) }));
}

export function lovedDishes(stats: DishStat[]): DishStat[] {
  return stats
    .filter((d) => totalVotes(d.votes) > 0 && d.loved >= 0.6)
    .sort((a, b) => b.loved - a.loved || totalVotes(b.votes) - totalVotes(a.votes));
}

export function skipDishes(stats: DishStat[]): DishStat[] {
  return stats.filter((d) => totalVotes(d.votes) > 0 && d.skip >= 0.55).sort((a, b) => b.skip - a.skip);
}

export function dishName(spot: Spot, reviews: Review[], dishId: string): string {
  const fromMenu = spot.menu.find((d) => d.id === dishId)?.name;
  if (fromMenu) return fromMenu;
  for (const r of reviews) {
    const d = r.dishes.find((x) => x.dishId === dishId);
    if (d) return d.name;
  }
  return "Dish";
}

// "What to order": the dishes with the most Must Try votes (among well-loved dishes)
export function whatToOrder(spot: Spot, reviews: Review[]): { dishes: string[]; mustTry: number } | null {
  const loved = lovedDishes(dishStats(spot, reviews)).sort((a, b) => b.votes.musttry - a.votes.musttry);
  if (!loved.length) return null;
  const top = loved.slice(0, loved[1] && loved[1].votes.musttry >= loved[0].votes.musttry * 0.45 ? 2 : 1);
  return { dishes: top.map((d) => d.name), mustTry: top[0].votes.musttry };
}

// ---------- top reviewers ----------
export interface ReviewerPick {
  user: User;
  review: Review;
  order: string[]; // dish names
}

export function topReviewerPicks(spot: Spot, reviews: Review[], limit = 4): ReviewerPick[] {
  const latestByUser = new Map<string, Review>();
  reviews.forEach((r) => {
    if (r.userId === "me") return;
    const prev = latestByUser.get(r.userId);
    if (!prev || r.date > prev.date) latestByUser.set(r.userId, r);
  });
  return [...latestByUser.values()]
    .map((review) => ({ user: getUser(review.userId)!, review }))
    .filter((p) => p.user)
    .sort((a, b) => b.user.credibility - a.user.credibility)
    .slice(0, limit)
    .map(({ user, review }) => ({
      user,
      review,
      order: review.recommendedOrder.map((id) => dishName(spot, reviews, id)),
    }));
}

// ---------- order by occasion ----------
export interface OccasionOrder {
  label: string;
  hint: string;
  dishes: string[];
}

export function occasionOrders(spot: Spot, reviews: Review[]): OccasionOrder[] {
  const loved = lovedDishes(dishStats(spot, reviews));
  const out: OccasionOrder[] = [];

  const counts = new Map<string, number>();
  reviews
    .filter((r) => r.company === "date" || r.company === "solo")
    .forEach((r) => {
      const key = [...r.recommendedOrder].sort().join("|");
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    });
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  let forTwo = top ? top[0].split("|").map((id) => dishName(spot, reviews, id)) : [];
  if (forTwo.length < 2) forTwo = [...new Set([...forTwo, ...loved.slice(0, 2).map((d) => d.name)])].slice(0, 2);
  if (forTwo.length) out.push({ label: "For 2", hint: "Most common order on dates and solo visits", dishes: forTwo });

  if (loved.length >= 3)
    out.push({ label: "Group", hint: "The best-loved dishes, to share", dishes: loved.slice(0, 4).map((d) => d.name) });

  const veg = loved.filter((d) => d.veg).slice(0, 3);
  if (veg.length && spot.diet !== "veg")
    out.push({ label: "Veg only", hint: "Best-loved vegetarian dishes", dishes: veg.map((d) => d.name) });
  if (spot.diet === "veg" && loved.length)
    out.push({ label: "Quick bite", hint: "The one dish people come back for", dishes: [loved[0].name] });

  return out;
}

// ---------- discovery ----------
export interface SpotSummary {
  spot: Spot;
  votes: VerdictCounts;
  total: number;
  pct: Record<Verdict, number>;
  reviewCount: number;
  recentReviews: number; // in the trending window
}

export function summarise(local: LocalData, city?: CityId): SpotSummary[] {
  const reviews = allReviews(local);
  const bySpot = new Map<string, Review[]>();
  reviews.forEach((r) => bySpot.set(r.spotId, [...(bySpot.get(r.spotId) ?? []), r]));
  const windowStart = shiftDate(latestDate(local), -21);
  return allSpots(local)
    .filter((s) => !city || s.city === city)
    .map((spot) => {
      const rs = bySpot.get(spot.id) ?? [];
      const votes = spotVotes(spot, rs, rs.some((r) => r.userId === "me") ? null : local.quickVerdicts[spot.id]);
      return {
        spot,
        votes,
        total: totalVotes(votes),
        pct: percentages(votes),
        reviewCount: rs.length,
        recentReviews: rs.filter((r) => r.date >= windowStart).length,
      };
    });
}

// Trending is measured against the newest review, so the demo never goes stale
function latestDate(local: LocalData): string {
  return local.visits.reduce((max, r) => (r.date > max ? r.date : max), DEMO_LATEST);
}

function shiftDate(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const lovedScore = (s: SpotSummary) => s.pct.musttry + s.pct.getit;
// Loved share, weighted so a spot with thousands of verdicts beats one with a handful
export const rankScore = (s: SpotSummary) => lovedScore(s) * Math.log10(10 + s.total);

export function mustTryNear(list: SpotSummary[], limit = 10): SpotSummary[] {
  return list
    .filter((s) => s.total >= 150)
    .sort((a, b) => b.pct.musttry - a.pct.musttry)
    .slice(0, limit);
}

export function trending(list: SpotSummary[], limit = 10): SpotSummary[] {
  return [...list]
    .filter((s) => s.recentReviews > 0)
    .sort((a, b) => b.recentReviews - a.recentReviews || b.total - a.total)
    .slice(0, limit);
}

// High Must Try share, but not many people know yet
export function hiddenGems(list: SpotSummary[]): SpotSummary[] {
  return list
    .filter((s) => s.total > 0 && s.total < 500 && s.pct.musttry >= 40)
    .sort((a, b) => b.pct.musttry - a.pct.musttry);
}

export function isOpenNow(spot: Spot, now: Date): boolean {
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const open = toMin(spot.hours.open);
  const close = toMin(spot.hours.close);
  if (close > open) return mins >= open && mins < close;
  return mins >= open || mins < close; // closes after midnight
}

export function isLateNight(spot: Spot): boolean {
  const [h] = spot.hours.close.split(":").map(Number);
  return h < 6 || spot.hours.close >= "23:30";
}

export function similarSpots(list: SpotSummary[], spot: Spot, limit = 6): SpotSummary[] {
  return list
    .filter((s) => s.spot.id !== spot.id && s.spot.city === spot.city)
    .map((s) => ({ s, shared: s.spot.cuisines.filter((c) => spot.cuisines.includes(c)).length }))
    .filter((x) => x.shared > 0 || x.s.spot.type === spot.type)
    .sort((a, b) => b.shared - a.shared || lovedScore(b.s) - lovedScore(a.s))
    .slice(0, limit)
    .map((x) => x.s);
}

export function listsWithSpot(local: LocalData, spotId: string): SpotList[] {
  return allLists(local).filter((l) => l.items.some((i) => i.spotId === spotId));
}

export function popularReviews(local: LocalData, city: CityId, limit = 6): Review[] {
  const ids = new Set(allSpots(local).filter((s) => s.city === city).map((s) => s.id));
  return allReviews(local)
    .filter((r) => ids.has(r.spotId) && r.userId !== "me" && r.text.length > 40)
    .sort((a, b) => b.likes - a.likes || byDateDesc(a, b))
    .slice(0, limit);
}

export interface DishHit {
  spot: Spot;
  dish: DishStat;
}

// Every dish in a city whose name contains the term, ranked by share of Get It + Must Try
export function dishHits(local: LocalData, city: CityId, term: string): DishHit[] {
  const query = term.trim().toLowerCase();
  if (!query) return [];
  const reviews = allReviews(local);
  const out: DishHit[] = [];
  allSpots(local)
    .filter((s) => s.city === city)
    .forEach((spot) => {
      dishStats(
        spot,
        reviews.filter((r) => r.spotId === spot.id),
      )
        .filter((d) => d.name.toLowerCase().includes(query) && totalVotes(d.votes) >= 3)
        .forEach((dish) => out.push({ spot, dish }));
    });
  return out.sort((a, b) => b.dish.loved - a.dish.loved || totalVotes(b.dish.votes) - totalVotes(a.dish.votes));
}

export function searchSpots(list: SpotSummary[], q: string): SpotSummary[] {
  const query = q.trim().toLowerCase();
  if (!query) return list;
  return list.filter(
    (s) =>
      s.spot.name.toLowerCase().includes(query) ||
      s.spot.area.toLowerCase().includes(query) ||
      s.spot.cuisines.some((c) => c.toLowerCase().includes(query)) ||
      s.spot.menu.some((d) => d.name.toLowerCase().includes(query)),
  );
}

// ---------- taste match ----------
// How close another user's taste is to yours (0–100), from:
//  - verdicts on spots you both reviewed (agree = same or neighbouring verdict)
//  - overlap in the cuisines you both rate Get It / Must Try
export function tasteMatch(local: LocalData, otherId: string): number {
  const reviews = allReviews(local);
  const mine = reviews.filter((r) => r.userId === "me");
  const theirs = reviews.filter((r) => r.userId === otherId);
  if (!mine.length || !theirs.length) return 0;

  let shared = 0;
  let agree = 0;
  mine.forEach((m) => {
    const t = theirs.find((x) => x.spotId === m.spotId);
    if (!t) return;
    shared++;
    if (Math.abs(VERDICTS.indexOf(m.verdict) - VERDICTS.indexOf(t.verdict)) <= 1) agree++;
  });

  const likedCuisines = (rs: Review[]) =>
    new Set(
      rs
        .filter((r) => r.verdict === "getit" || r.verdict === "musttry")
        .flatMap((r) => findSpot(local, r.spotId)?.cuisines ?? []),
    );
  const a = likedCuisines(mine);
  const b = likedCuisines(theirs);
  const inter = [...a].filter((c) => b.has(c)).length;
  const union = new Set([...a, ...b]).size || 1;
  const verdictScore = shared ? agree / shared : 0.5;

  return Math.round(45 + 50 * (0.55 * (inter / union) + 0.45 * verdictScore));
}

export interface TastePick {
  user: User;
  review: Review;
  match: number;
}

export function tastePicks(local: LocalData, reviews: Review[]): TastePick[] {
  const seen = new Set<string>();
  return reviews
    .filter((r) => r.userId !== "me" && !seen.has(r.userId) && seen.add(r.userId))
    .map((review) => ({ user: getUser(review.userId)!, review, match: tasteMatch(local, review.userId) }))
    .filter((p) => p.user && p.match >= 60)
    .sort((a, b) => b.match - a.match)
    .slice(0, 3);
}

// ---------- diary ----------
export function diaryStats(local: LocalData, userId: string, now: Date) {
  const mine = reviewsByUser(local, userId);
  const yearAgo = new Date(now);
  yearAgo.setFullYear(now.getFullYear() - 1);
  const since = yearAgo.toISOString().slice(0, 10);
  const cuisineCount = new Map<string, number>();
  mine.forEach((r) =>
    findSpot(local, r.spotId)?.cuisines.forEach((c) => cuisineCount.set(c, (cuisineCount.get(c) ?? 0) + 1)),
  );
  return {
    visits: mine.length,
    spots: new Set([...mine.map((r) => r.spotId), ...(userId === "me" ? local.been : [])]).size,
    mustTry: mine.filter((r) => r.verdict === "musttry").length,
    thisYear: mine.filter((r) => r.date >= since).length,
    spend: mine.filter((r) => r.date >= since).reduce((s, r) => s + r.spendPerPerson, 0),
    cuisines: [...cuisineCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([c]) => c),
  };
}

// "Hyderabad", or "Hyderabad and Bengaluru" when a list spans cities
export function listCities(local: LocalData, list: SpotList): string {
  const cities = [...new Set(list.items.map((i) => findSpot(local, i.spotId)?.city).filter((c): c is CityId => !!c))];
  const names = (cities.length ? cities : [list.city]).map((c) => cityNameOf(c));
  return names.length <= 2 ? names.join(" and ") : `${names.length} cities`;
}

const CITY_NAMES: Record<CityId, string> = { hyderabad: "Hyderabad", bengaluru: "Bengaluru", mumbai: "Mumbai", noida: "Noida" };
const cityNameOf = (c: CityId) => CITY_NAMES[c];
