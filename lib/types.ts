export type Verdict = "skip" | "okayish" | "getit" | "musttry";
export type VerdictCounts = Record<Verdict, number>;

export type CityId = "hyderabad" | "bengaluru" | "mumbai" | "noida";
export type SpotType = "street" | "cafe" | "qsr" | "casual" | "premium";
export type Diet = "veg" | "nonveg" | "both"; // pure veg / non-veg only / serves both
export type Company = "solo" | "date" | "family" | "group"; // also the review's "occasion"
export type VerifyMethod = "gps" | "qr" | "upi";

export interface City {
  id: CityId;
  name: string;
  center: [number, number];
  zoom: number;
}

export interface Dish {
  id: string; // "hyd-03-d2"
  name: string;
  price: number; // ₹
  veg: boolean;
  votes: VerdictCounts; // base votes from people who didn't write a review
}

export type CoverTone =
  | "saffron"
  | "leaf"
  | "chilli"
  | "jamun"
  | "haldi"
  | "masala"
  | "coconut"
  | "sea"
  | "rose"
  | "night";

export interface Spot {
  id: string; // "hyd-03"
  name: string;
  city: CityId;
  area: string;
  lat: number;
  lng: number;
  type: SpotType;
  cuisines: string[];
  price: 1 | 2 | 3 | 4; // ₹ … ₹₹₹₹
  diet: Diet;
  hours: { open: string; close: string }; // "18:00"–"02:00" (close < open = past midnight)
  avgSpend: number; // ₹ per person
  address: string;
  cover: { emoji: string; tone: CoverTone };
  photo: number | null; // Pexels photo id; null shows the gradient + emoji cover
  photoCat?: string; // photo category, used to try another photo if this one fails to load
  votes: VerdictCounts; // base votes (ratings without a written review)
  verifiedVisits: number;
  aiSummary: string;
  menu: Dish[];
  occasions: string[]; // "Date night", "Late night", "Group hangout"…
  communityAdded: boolean;
  checkins?: number; // user-added spots only: "Pending: needs 3 check-ins"
}

export interface User {
  id: string;
  name: string;
  initials: string;
  city: CityId;
  bio: string;
  credibility: number; // 0–100
  followers: number;
  following: string[]; // user ids, drives the friends feed
}

export interface DishVerdict {
  dishId: string;
  name: string;
  verdict: Verdict;
  note?: string;
}

export interface Review {
  id: string;
  spotId: string;
  userId: string;
  date: string; // "2026-11-28"
  verdict: Verdict;
  text: string;
  dishes: DishVerdict[];
  recommendedOrder: string[]; // dish ids: one dish or a combo
  spendPerPerson: number;
  company: Company;
  verified: VerifyMethod | null;
  likes: number;
}

export interface SpotList {
  id: string;
  title: string;
  city: CityId;
  curatorId: string; // a user id, or "me"
  description: string;
  items: { spotId: string; note: string }[]; // ranked order
}

// Everything the demo user creates, stored under one localStorage key
export interface LocalData {
  version: 2;
  session: { userId: "me"; phone: string } | null;
  profile: { name: string } | null; // set on the "Set up your profile" step after OTP
  city: CityId | null; // null until picked during onboarding
  onboarded: boolean;
  introDismissed: boolean;
  visits: Review[]; // merged with seed reviews
  spots: Spot[]; // community-added spots
  lists: SpotList[]; // lists the user creates
  follows: string[]; // user ids
  likedReviews: string[];
  likedSpots: string[]; // first 4 show as favourites on the profile
  wantToTry: string[];
  been: string[]; // marked as visited without a full log
  quickVerdicts: Record<string, Verdict>; // one-tap verdicts by spot id
}
