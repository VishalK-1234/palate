import type { SpotList } from "@/lib/types";

// Curated lists by fictional users
export const LISTS: SpotList[] = [
  {
    id: "best-biryani-hyderabad",
    title: "Best biryani in Hyderabad, ranked",
    city: "hyderabad",
    curatorId: "u01",
    description: "Where the biryani is the main event, not a menu filler. Ranked after many, many plates.",
    items: [
      { spotId: "hyd-01", note: "Mutton dum biryani is the benchmark. Go with friends and order the double ka meetha." },
      { spotId: "hyd-10", note: "Not a biryani house, but the chicken fry biryani surprises on a meals day." },
      { spotId: "hyd-06", note: "Grill first, biryani second. Still worth it on a group night." },
    ],
  },
  {
    id: "late-night-noida",
    title: "Late-night food in Noida",
    city: "noida",
    curatorId: "u20",
    description: "Open after 11 pm and actually good. Tested on many post-shift hunger attacks.",
    items: [
      { spotId: "noi-02", note: "Aloo pyaaz paratha at 2 am. Nothing else comes close." },
      { spotId: "noi-07", note: "Dal makhani and butter chicken until 1 am." },
      { spotId: "noi-04", note: "Galouti rolls for the drive home." },
      { spotId: "noi-03", note: "Tandoori momos if you're near Sector 104." },
    ],
  },
  {
    id: "blr-breakfast",
    title: "Bengaluru breakfasts worth waking up for",
    city: "bengaluru",
    curatorId: "u07",
    description: "Dosas, idlis and filter coffee before 9 am. The early queue is part of it.",
    items: [
      { spotId: "blr-01", note: "Benne masala dosa and filter coffee. Arrive before 8:30 on weekends." },
      { spotId: "blr-06", note: "Come for breakfast, stay for the oota." },
      { spotId: "blr-05", note: "Chicken puffs fresh out of the oven at 8 am." },
    ],
  },
  {
    id: "mumbai-under-150",
    title: "Mumbai street food under ₹150",
    city: "mumbai",
    curatorId: "u14",
    description: "Proper Mumbai snacks that won't dent your wallet.",
    items: [
      { spotId: "bom-01", note: "The vada pav every other vada pav is judged against." },
      { spotId: "bom-09", note: "Kutchi dabeli with extra peanuts." },
      { spotId: "bom-07", note: "End the night with malai kulfi by the beach." },
      { spotId: "bom-04", note: "Mysore masala dosa and kaapi for breakfast." },
    ],
  },
  {
    id: "hyd-street-under-100",
    title: "Hyderabad street food under ₹100",
    city: "hyderabad",
    curatorId: "u29",
    description: "Carts and counters where ₹100 gets you a proper feed.",
    items: [
      { spotId: "hyd-03", note: "Cut mirchi with onion and lemon, before 8 pm." },
      { spotId: "hyd-14", note: "Dahi puri, second batch after 6 pm." },
      { spotId: "hyd-28", note: "Ask for the extra spicy round of pani puri." },
      { spotId: "hyd-21", note: "Paya and sheermal before sunrise." },
      { spotId: "hyd-02", note: "Irani chai and Osmania biscuits." },
    ],
  },
  {
    id: "blr-after-midnight",
    title: "Bengaluru after midnight",
    city: "bengaluru",
    curatorId: "u30",
    description: "For when the pubs close and you're still hungry.",
    items: [
      { spotId: "blr-15", note: "Seekh kebabs off the coals." },
      { spotId: "blr-09", note: "Mutton donne biryani till 2 am." },
      { spotId: "blr-30", note: "Aloo pyaaz paratha on the walk home." },
      { spotId: "blr-20", note: "Shami kebab and a quiet street." },
    ],
  },
  {
    id: "mumbai-seafood",
    title: "Mumbai seafood, no tourist traps",
    city: "mumbai",
    curatorId: "u35",
    description: "Thalis, fry and sukka, where the locals actually eat.",
    items: [
      { spotId: "bom-02", note: "Surmai thali and sol kadhi." },
      { spotId: "bom-28", note: "Crab sukka, book on weekends." },
      { spotId: "bom-17", note: "Rava pomfret straight from the kadhai." },
    ],
  },
  {
    id: "noida-chaat",
    title: "Noida chaat crawl",
    city: "noida",
    curatorId: "u38",
    description: "Four stops, one evening, zero regrets.",
    items: [
      { spotId: "noi-10", note: "Raj kachori to start." },
      { spotId: "noi-16", note: "Aloo tikki chaat." },
      { spotId: "noi-27", note: "Chole kulche from the cart." },
      { spotId: "noi-17", note: "End with matka kulfi." },
    ],
  },
];
