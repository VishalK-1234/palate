"use client";

/**
 * Everything the demo user creates lives in one localStorage key.
 * Seed data never changes; selectors merge it with this at render time.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ME } from "@/data/users";
import type { CityId, LocalData, Review, Spot, SpotList, User, Verdict } from "./types";

const KEY = "palate:v2";

function fresh(): LocalData {
  return {
    version: 2,
    session: null,
    profile: null,
    city: null,
    onboarded: false,
    introDismissed: false,
    visits: [],
    spots: [],
    lists: [],
    follows: [], // filled during onboarding
    likedReviews: [],
    likedSpots: [],
    wantToTry: [],
    been: [],
    quickVerdicts: {},
  };
}

function load(): LocalData {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw) as LocalData;
    return parsed.version === 2 ? { ...fresh(), ...parsed } : fresh();
  } catch {
    return fresh();
  }
}

function save(data: LocalData) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked (private mode): the demo keeps working in memory
  }
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] ?? ""))).toUpperCase() || "ME";
}

function meFields(name?: string) {
  return name ? { name, initials: initialsOf(name) } : {};
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

interface Store {
  ready: boolean;
  data: LocalData;
  city: CityId; // falls back to Hyderabad until the user picks one
  me: User; // the demo user, with the name they entered at sign-in
  login: (phone: string, name: string) => void;
  logout: () => void;
  setCity: (city: CityId) => void;
  finishOnboarding: () => void;
  dismissIntro: () => void;
  addVisit: (review: Review) => void;
  addSpot: (spot: Spot) => void;
  createList: (title: string, city: CityId, firstSpotId?: string) => SpotList;
  addToList: (listId: string, spotId: string, note?: string) => void;
  removeFromList: (listId: string, spotId: string) => void;
  toggleFollow: (userId: string) => void;
  toggleLikeReview: (reviewId: string) => void;
  toggleLikeSpot: (spotId: string) => void;
  toggleWant: (spotId: string) => void;
  toggleBeen: (spotId: string) => void;
  setQuickVerdict: (spotId: string, v: Verdict | null) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LocalData>(fresh);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Read localStorage once in the browser (it doesn't exist on the server)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(load());
    setReady(true);
  }, []);

  const update = useCallback((fn: (d: LocalData) => LocalData) => {
    setData((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });
  }, []);

  const store: Store = {
    ready,
    data,
    city: data.city ?? "hyderabad",
    me: { ...ME, ...meFields(data.profile?.name), following: data.follows },
    login: (phone, name) => update((d) => ({ ...d, session: { userId: "me", phone }, profile: { name } })),
    logout: () => update((d) => ({ ...d, session: null })),
    setCity: (city) => update((d) => ({ ...d, city })),
    finishOnboarding: () => update((d) => ({ ...d, onboarded: true })),
    dismissIntro: () => update((d) => ({ ...d, introDismissed: true })),
    addVisit: (review) =>
      update((d) => ({
        ...d,
        visits: [...d.visits, review],
        been: d.been.includes(review.spotId) ? d.been : [...d.been, review.spotId],
        wantToTry: d.wantToTry.filter((x) => x !== review.spotId),
        quickVerdicts: Object.fromEntries(Object.entries(d.quickVerdicts).filter(([k]) => k !== review.spotId)),
      })),
    addSpot: (spot) => update((d) => ({ ...d, spots: [...d.spots, spot] })),
    createList: (title, city, firstSpotId) => {
      const list: SpotList = {
        id: `my-${Date.now()}`,
        title,
        city,
        curatorId: "me",
        description: "",
        items: firstSpotId ? [{ spotId: firstSpotId, note: "" }] : [],
      };
      update((d) => ({ ...d, lists: [...d.lists, list] }));
      return list;
    },
    addToList: (listId, spotId, note = "") =>
      update((d) => ({
        ...d,
        lists: d.lists.map((l) =>
          l.id === listId && !l.items.some((i) => i.spotId === spotId) ? { ...l, items: [...l.items, { spotId, note }] } : l,
        ),
      })),
    removeFromList: (listId, spotId) =>
      update((d) => ({
        ...d,
        lists: d.lists.map((l) => (l.id === listId ? { ...l, items: l.items.filter((i) => i.spotId !== spotId) } : l)),
      })),
    toggleFollow: (userId) => update((d) => ({ ...d, follows: toggle(d.follows, userId) })),
    toggleLikeReview: (id) => update((d) => ({ ...d, likedReviews: toggle(d.likedReviews, id) })),
    toggleLikeSpot: (id) => update((d) => ({ ...d, likedSpots: toggle(d.likedSpots, id) })),
    toggleWant: (id) => update((d) => ({ ...d, wantToTry: toggle(d.wantToTry, id) })),
    toggleBeen: (id) => update((d) => ({ ...d, been: toggle(d.been, id) })),
    setQuickVerdict: (spotId, v) =>
      update((d) => {
        const quickVerdicts = { ...d.quickVerdicts };
        if (v) quickVerdicts[spotId] = v;
        else delete quickVerdicts[spotId];
        return {
          ...d,
          quickVerdicts,
          been: v && !d.been.includes(spotId) ? [...d.been, spotId] : d.been,
          wantToTry: v ? d.wantToTry.filter((x) => x !== spotId) : d.wantToTry,
        };
      }),
    resetDemo: () => update((d) => ({ ...fresh(), session: d.session, profile: d.profile, city: d.city, onboarded: true, follows: d.follows })),
  };

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
