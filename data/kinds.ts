/**
 * Spot "kinds": the defaults for a type of place (cuisine, hours, photo category)
 * plus a bank of typical dishes. New spots are written as one line each and
 * get a menu picked from their kind's bank.
 */
import type { CoverTone, Diet, SpotType } from "@/lib/types";
import type { PhotoCat } from "./photos";
import type { DishHint } from "./generate";

export interface Kind {
  type: SpotType;
  cuisines: string[];
  diet: Diet;
  hours: [string, string];
  basePrice: 1 | 2 | 3 | 4; // the price level the dish prices below are written for
  emoji: string;
  tone: CoverTone;
  photo: PhotoCat;
  occasions: string[];
  dishes: [name: string, price: number, veg: boolean, hint: DishHint][];
}

export const KINDS = {
  biryani: {
    type: "casual", cuisines: ["Biryani", "Mughlai"], diet: "both", hours: ["12:00", "23:30"], basePrice: 2,
    emoji: "🍛", tone: "saffron", photo: "biryani", occasions: ["Group hangout", "Family", "Weekend lunch"],
    dishes: [
      ["Mutton dum biryani", 380, false, "star"], ["Chicken dum biryani", 300, false, "star"], ["Chicken 65", 240, false, "good"],
      ["Mirchi ka salan", 80, true, "good"], ["Double ka meetha", 110, true, "good"], ["Egg biryani", 200, false, "ok"],
      ["Veg biryani", 240, true, "ok"], ["Tandoori chicken (half)", 320, false, "good"], ["Rumali roti", 30, true, "ok"],
      ["Chicken lollipop", 260, false, "ok"], ["Paneer 65", 230, true, "avoid"],
    ],
  },
  tiffin: {
    type: "qsr", cuisines: ["South Indian", "Tiffins"], diet: "veg", hours: ["06:30", "22:00"], basePrice: 1,
    emoji: "🫓", tone: "haldi", photo: "southindian", occasions: ["Breakfast", "Quick bite", "Family"],
    dishes: [
      ["Masala dosa", 90, true, "star"], ["Ghee podi idli", 80, true, "star"], ["Medu vada", 60, true, "good"],
      ["Filter coffee", 35, true, "star"], ["Rava dosa", 100, true, "good"], ["Pongal", 80, true, "good"],
      ["Onion uttapam", 100, true, "ok"], ["Upma", 60, true, "ok"], ["Set dosa", 90, true, "ok"], ["Chinese dosa", 130, true, "avoid"],
    ],
  },
  irani: {
    type: "cafe", cuisines: ["Irani", "Chai", "Bakery"], diet: "both", hours: ["05:30", "23:00"], basePrice: 1,
    emoji: "☕", tone: "masala", photo: "chai", occasions: ["Breakfast", "Quick bite", "Solo"],
    dishes: [
      ["Irani chai", 25, true, "star"], ["Osmania biscuits", 40, true, "star"], ["Bun maska", 35, true, "good"],
      ["Keema samosa", 30, false, "good"], ["Lukhmi", 40, false, "good"], ["Chicken puff", 45, false, "ok"],
      ["Plum cake", 50, true, "ok"], ["Cold coffee", 70, true, "avoid"],
    ],
  },
  meals: {
    type: "casual", cuisines: ["Andhra", "Meals"], diet: "both", hours: ["11:30", "22:30"], basePrice: 2,
    emoji: "🍚", tone: "leaf", photo: "thali", occasions: ["Weekday lunch", "Family", "Group hangout"],
    dishes: [
      ["Veg meals (unlimited)", 200, true, "star"], ["Gongura mutton", 360, false, "star"], ["Chicken fry piece", 280, false, "good"],
      ["Ulavacharu", 130, true, "good"], ["Pappu with ghee", 90, true, "good"], ["Fish pulusu", 340, false, "good"],
      ["Curd rice", 80, true, "ok"], ["Chicken biryani", 300, false, "ok"], ["Paneer curry", 220, true, "avoid"],
    ],
  },
  thali: {
    type: "casual", cuisines: ["Thali", "North Indian"], diet: "veg", hours: ["11:30", "22:30"], basePrice: 2,
    emoji: "🥘", tone: "saffron", photo: "thali", occasions: ["Family", "Weekday lunch", "Festive meal"],
    dishes: [
      ["Unlimited thali", 320, true, "star"], ["Dal baati churma", 260, true, "good"], ["Kadhi pakora", 160, true, "good"],
      ["Gatte ki sabzi", 200, true, "good"], ["Shrikhand", 90, true, "star"], ["Phulka basket", 60, true, "ok"],
      ["Paneer tikka", 260, true, "ok"], ["Jeera rice", 120, true, "ok"], ["Chinese platter", 280, true, "avoid"],
    ],
  },
  chaat: {
    type: "street", cuisines: ["Chaat", "Street food"], diet: "veg", hours: ["16:00", "22:30"], basePrice: 1,
    emoji: "🥙", tone: "rose", photo: "chaat", occasions: ["Evening snack", "Quick bite", "Students"],
    dishes: [
      ["Pani puri", 40, true, "star"], ["Dahi puri", 60, true, "star"], ["Sev puri", 50, true, "good"],
      ["Aloo tikki chaat", 70, true, "good"], ["Bhel puri", 50, true, "good"], ["Ragda pattice", 70, true, "ok"],
      ["Papdi chaat", 60, true, "ok"], ["Cheese pani puri", 80, true, "avoid"],
    ],
  },
  streetsnack: {
    type: "street", cuisines: ["Street food", "Snacks"], diet: "veg", hours: ["09:00", "22:30"], basePrice: 1,
    emoji: "🥔", tone: "chilli", photo: "streetsnack", occasions: ["Quick bite", "Commute snack", "Rainy day"],
    dishes: [
      ["Vada pav", 25, true, "star"], ["Samosa", 20, true, "good"], ["Mirchi bajji", 30, true, "star"],
      ["Onion pakoda", 40, true, "good"], ["Bread pakora", 30, true, "ok"], ["Cutting chai", 15, true, "good"],
      ["Cheese sandwich", 70, true, "ok"], ["Schezwan vada pav", 40, true, "avoid"],
    ],
  },
  kebab: {
    type: "street", cuisines: ["Kebabs", "Mughlai"], diet: "both", hours: ["18:00", "01:30"], basePrice: 2,
    emoji: "🍢", tone: "night", photo: "kebab", occasions: ["Late night", "Group hangout", "Food walk"],
    dishes: [
      ["Mutton seekh kebab", 260, false, "star"], ["Chicken tangdi kebab", 240, false, "star"], ["Shami kebab", 160, false, "good"],
      ["Chicken malai tikka", 260, false, "good"], ["Rumali roti", 30, true, "good"], ["Phirni", 70, true, "good"],
      ["Paneer tikka", 220, true, "ok"], ["Chicken shawarma", 150, false, "ok"], ["Bheja fry", 200, false, "ok"],
    ],
  },
  dhaba: {
    type: "casual", cuisines: ["North Indian", "Punjabi", "Dhaba"], diet: "both", hours: ["11:00", "01:00"], basePrice: 2,
    emoji: "🧆", tone: "saffron", photo: "curry", occasions: ["Late night", "Family", "Group hangout"],
    dishes: [
      ["Dal makhani", 250, true, "star"], ["Butter chicken", 360, false, "star"], ["Kadhai paneer", 280, true, "good"],
      ["Tandoori roti", 25, true, "good"], ["Butter naan", 50, true, "good"], ["Lassi", 90, true, "good"],
      ["Mutton rogan josh", 420, false, "ok"], ["Veg biryani", 240, true, "ok"], ["Chilli chicken", 300, false, "avoid"],
    ],
  },
  punjabi: {
    type: "qsr", cuisines: ["Punjabi", "North Indian"], diet: "veg", hours: ["08:00", "22:00"], basePrice: 1,
    emoji: "🫓", tone: "saffron", photo: "punjabi", occasions: ["Breakfast", "Weekend lunch", "Family"],
    dishes: [
      ["Chole bhature", 140, true, "star"], ["Amritsari kulcha", 160, true, "star"], ["Chole kulche", 100, true, "good"],
      ["Sweet lassi", 80, true, "good"], ["Rajma chawal", 130, true, "good"], ["Aloo paratha", 90, true, "ok"],
      ["Paneer pakoda", 120, true, "ok"], ["Masala dosa", 120, true, "avoid"],
    ],
  },
  momos: {
    type: "qsr", cuisines: ["Momos", "Tibetan"], diet: "both", hours: ["12:00", "23:30"], basePrice: 1,
    emoji: "🥟", tone: "rose", photo: "momos", occasions: ["Quick bite", "Students", "Rainy day"],
    dishes: [
      ["Chicken steamed momos", 130, false, "star"], ["Tandoori momos", 170, false, "star"], ["Veg jhol momos", 140, true, "good"],
      ["Pan-fried momos", 160, false, "good"], ["Thukpa", 170, false, "good"], ["Afghani momos", 180, false, "ok"],
      ["Paneer momos", 140, true, "ok"], ["Chocolate momos", 150, true, "avoid"],
    ],
  },
  cafe: {
    type: "cafe", cuisines: ["Café", "Continental"], diet: "both", hours: ["09:00", "23:00"], basePrice: 3,
    emoji: "☕", tone: "coconut", photo: "cafe", occasions: ["Work from café", "Brunch", "Date night"],
    dishes: [
      ["Cappuccino", 220, true, "good"], ["Cold brew", 240, true, "good"], ["Eggs Benedict", 380, false, "good"],
      ["Basque cheesecake", 320, true, "star"], ["Avocado toast", 380, true, "ok"], ["Chicken pesto sandwich", 360, false, "ok"],
      ["Hazelnut frappé", 270, true, "ok"], ["Alfredo pasta", 420, true, "avoid"],
    ],
  },
  bakery: {
    type: "cafe", cuisines: ["Bakery", "Snacks"], diet: "both", hours: ["08:00", "22:00"], basePrice: 1,
    emoji: "🥐", tone: "coconut", photo: "bakery", occasions: ["Quick bite", "Evening snack", "Breakfast"],
    dishes: [
      ["Butter croissant", 90, true, "star"], ["Chicken puff", 45, false, "star"], ["Dil pasand", 40, true, "good"],
      ["Coconut bun", 30, true, "good"], ["Honey cake slice", 50, true, "good"], ["Egg puff", 35, false, "ok"],
      ["Garlic bread", 80, true, "ok"], ["Black forest pastry", 80, true, "avoid"],
    ],
  },
  burger: {
    type: "qsr", cuisines: ["Burgers", "Fast food"], diet: "both", hours: ["11:00", "01:00"], basePrice: 2,
    emoji: "🍔", tone: "haldi", photo: "burger", occasions: ["Late night", "Quick bite", "Students"],
    dishes: [
      ["Classic smash burger", 249, false, "star"], ["Crispy chicken burger", 229, false, "good"], ["Peri peri fries", 129, true, "good"],
      ["Aloo tikki burger", 149, true, "ok"], ["Chicken wings", 269, false, "good"], ["Oreo shake", 179, true, "ok"],
      ["Paneer burger", 189, true, "ok"], ["Loaded nachos", 199, true, "avoid"],
    ],
  },
  dessert: {
    type: "cafe", cuisines: ["Desserts", "Ice cream"], diet: "veg", hours: ["12:00", "00:00"], basePrice: 1,
    emoji: "🍨", tone: "rose", photo: "dessert", occasions: ["Dessert run", "Date night", "Evening snack"],
    dishes: [
      ["Malai kulfi", 70, true, "star"], ["Kulfi falooda", 140, true, "star"], ["Jalebi with rabdi", 90, true, "good"],
      ["Mango ice cream", 90, true, "good"], ["Sitaphal ice cream", 100, true, "good"], ["Gulab jamun", 60, true, "ok"],
      ["Brownie sundae", 180, true, "ok"], ["Bubblegum ice cream", 90, true, "avoid"],
    ],
  },
  seafood: {
    type: "casual", cuisines: ["Coastal", "Seafood"], diet: "both", hours: ["12:00", "23:00"], basePrice: 3,
    emoji: "🐟", tone: "sea", photo: "seafood", occasions: ["Weekend lunch", "Family", "Date night"],
    dishes: [
      ["Fish thali", 480, false, "star"], ["Prawn masala", 520, false, "star"], ["Rava fried pomfret", 560, false, "good"],
      ["Crab sukka", 720, false, "good"], ["Appam with stew", 220, true, "good"], ["Sol kadhi", 80, true, "good"],
      ["Fish curry rice", 380, false, "ok"], ["Chicken ghee roast", 420, false, "ok"], ["Veg kurma", 240, true, "avoid"],
    ],
  },
  premium: {
    type: "premium", cuisines: ["Modern Indian", "Fine dining"], diet: "both", hours: ["12:30", "23:30"], basePrice: 4,
    emoji: "🍽️", tone: "jamun", photo: "finedining", occasions: ["Date night", "Celebration", "Business dinner"],
    dishes: [
      ["Tasting menu (7 course)", 3200, false, "good"], ["Galouti kebab", 720, false, "star"], ["Smoked dal", 520, true, "good"],
      ["Lamb shank nihari", 1250, false, "good"], ["Jackfruit biryani", 680, true, "ok"], ["Tandoori broccoli", 520, true, "ok"],
      ["Gulkand kulfi", 420, true, "star"], ["Truffle naan", 420, true, "avoid"],
    ],
  },
  sushi: {
    type: "premium", cuisines: ["Japanese", "Sushi"], diet: "both", hours: ["12:30", "23:00"], basePrice: 4,
    emoji: "🍣", tone: "sea", photo: "sushi", occasions: ["Date night", "Celebration", "Business dinner"],
    dishes: [
      ["Salmon nigiri", 690, false, "star"], ["Spicy tuna roll", 760, false, "good"], ["Prawn tempura roll", 720, false, "good"],
      ["Avocado maki", 520, true, "ok"], ["Miso ramen", 740, false, "ok"], ["Matcha cheesecake", 480, true, "good"],
      ["Cream cheese roll", 620, false, "avoid"],
    ],
  },
  bar: {
    type: "casual", cuisines: ["Gastropub", "Bar food"], diet: "both", hours: ["12:00", "01:00"], basePrice: 3,
    emoji: "🍺", tone: "haldi", photo: "bar", occasions: ["Group hangout", "Drinks", "Office party"],
    dishes: [
      ["House wheat beer (pint)", 420, true, "good"], ["Kokum gin sour", 520, true, "good"], ["Chicken ghee roast wings", 460, false, "star"],
      ["Pork belly bao", 520, false, "star"], ["Masala peanuts", 220, true, "good"], ["Truffle fries", 340, true, "ok"],
      ["Margherita pizza", 520, true, "ok"], ["Loaded nachos", 380, true, "avoid"],
    ],
  },
  indochinese: {
    type: "qsr", cuisines: ["Indo-Chinese"], diet: "both", hours: ["12:00", "00:30"], basePrice: 2,
    emoji: "🥡", tone: "chilli", photo: "chinese", occasions: ["Late night", "Students", "Quick bite"],
    dishes: [
      ["Chicken hakka noodles", 220, false, "star"], ["Gobi manchurian", 180, true, "good"], ["Chilli chicken (dry)", 260, false, "star"],
      ["Schezwan fried rice", 220, true, "good"], ["Veg spring rolls", 160, true, "ok"], ["Hot and sour soup", 140, true, "good"],
      ["American chop suey", 250, false, "ok"], ["Paneer chilli", 240, true, "avoid"],
    ],
  },
  rolls: {
    type: "street", cuisines: ["Rolls", "Street food"], diet: "both", hours: ["16:00", "01:00"], basePrice: 1,
    emoji: "🌯", tone: "masala", photo: "rolls", occasions: ["Late night", "Quick bite", "Students"],
    dishes: [
      ["Chicken seekh roll", 140, false, "star"], ["Egg chicken roll", 150, false, "star"], ["Mutton boti roll", 180, false, "good"],
      ["Paneer tikka roll", 130, true, "good"], ["Double egg roll", 90, false, "good"], ["Aloo roll", 80, true, "ok"],
      ["Mayo chicken roll", 150, false, "avoid"],
    ],
  },
  pizza: {
    type: "casual", cuisines: ["Pizza", "Italian"], diet: "both", hours: ["12:00", "23:30"], basePrice: 3,
    emoji: "🍕", tone: "chilli", photo: "pizza", occasions: ["Date night", "Group hangout", "Weekend"],
    dishes: [
      ["Margherita (wood-fired)", 420, true, "star"], ["Spicy pepperoni", 560, false, "star"], ["Tandoori paneer pizza", 480, true, "good"],
      ["Garlic knots", 220, true, "good"], ["Tiramisu", 320, true, "good"], ["Penne arrabbiata", 380, true, "ok"],
      ["Chicken alfredo pasta", 460, false, "ok"], ["Paneer makhani pizza", 480, true, "avoid"],
    ],
  },
  paratha: {
    type: "street", cuisines: ["North Indian", "Street food"], diet: "both", hours: ["20:00", "04:00"], basePrice: 1,
    emoji: "🌙", tone: "night", photo: "paratha", occasions: ["Late night", "Students", "Solo"],
    dishes: [
      ["Aloo pyaaz paratha", 70, true, "star"], ["Paneer paratha", 90, true, "good"], ["Anda paratha", 90, false, "good"],
      ["Masala chai", 20, true, "good"], ["Bread omelette", 60, false, "good"], ["Maggi masala noodles", 60, true, "ok"],
      ["Cheese paratha", 110, true, "ok"],
    ],
  },
  pavbhaji: {
    type: "street", cuisines: ["Street food", "Mumbai"], diet: "veg", hours: ["11:00", "00:30"], basePrice: 1,
    emoji: "🥘", tone: "saffron", photo: "pavbhaji", occasions: ["Family", "Late night", "Quick bite"],
    dishes: [
      ["Butter pav bhaji", 170, true, "star"], ["Cheese pav bhaji", 210, true, "good"], ["Masala pav", 110, true, "good"],
      ["Tawa pulao", 190, true, "good"], ["Kulfi falooda", 140, true, "good"], ["Jain pav bhaji", 170, true, "ok"],
      ["Mushroom pav bhaji", 220, true, "avoid"],
    ],
  },
  deccani: {
    type: "street", cuisines: ["Hyderabadi", "Breakfast"], diet: "nonveg", hours: ["05:00", "12:00"], basePrice: 1,
    emoji: "🍲", tone: "masala", photo: "meatcurry", occasions: ["Early morning", "Weekend breakfast", "Solo"],
    dishes: [
      ["Nalli nihari", 170, false, "star"], ["Haleem", 180, false, "star"], ["Paya with sheermal", 150, false, "good"],
      ["Khichdi keema khatta", 140, false, "good"], ["Marag", 160, false, "good"], ["Sheermal", 30, true, "good"],
      ["Kheer", 60, true, "ok"],
    ],
  },
} satisfies Record<string, Kind>;

export type KindId = keyof typeof KINDS;
