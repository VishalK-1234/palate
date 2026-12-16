import type { User } from "@/lib/types";

// All users are fictional.
export const ME: User = {
  id: "me",
  name: "Demo Foodie",
  initials: "DF",
  city: "hyderabad",
  bio: "Logging every plate. Biryani first, questions later.",
  credibility: 58,
  followers: 42,
  following: ["u01", "u02", "u05", "u07", "u13", "u19", "u24", "u26", "u27"],
};

export const USERS: User[] = [
  // Hyderabad
  { id: "u01", name: "Riya Menon", initials: "RM", city: "hyderabad", bio: "Biryani cartographer. 140+ plates logged across the old city.", credibility: 92, followers: 3120, following: ["u02", "u05"] },
  { id: "u02", name: "Sameer Qureshi", initials: "SQ", city: "hyderabad", bio: "Up at 5 am for nihari. Will review your chai.", credibility: 88, followers: 2480, following: ["u01"] },
  { id: "u03", name: "Lavanya Rao", initials: "LR", city: "hyderabad", bio: "Andhra meals, always. Spice tolerance: dangerous.", credibility: 74, followers: 960, following: ["u01", "u06"] },
  { id: "u04", name: "Karthik Varma", initials: "KV", city: "hyderabad", bio: "Hitech City lunch breaks, documented.", credibility: 61, followers: 410, following: ["u03"] },
  { id: "u05", name: "Nazia Fatima", initials: "NF", city: "hyderabad", bio: "Irani cafés and late-night haleem runs.", credibility: 81, followers: 1730, following: ["u02"] },
  { id: "u06", name: "Pranav Goud", initials: "PG", city: "hyderabad", bio: "Student budget, big appetite.", credibility: 47, followers: 180, following: ["u04"] },
  { id: "u25", name: "Fatima Siddiqui", initials: "FS", city: "hyderabad", bio: "Desserts are a main course if you believe hard enough.", credibility: 76, followers: 1210, following: ["u01", "u05"] },
  // Bengaluru
  { id: "u07", name: "Ananya Hegde", initials: "AH", city: "bengaluru", bio: "Darshini breakfasts before work. Filter coffee purist.", credibility: 90, followers: 2860, following: ["u10", "u24"] },
  { id: "u08", name: "Rohan D'Souza", initials: "RD", city: "bengaluru", bio: "Mangalorean by birth, brewery regular by choice.", credibility: 77, followers: 1040, following: ["u07"] },
  { id: "u09", name: "Meghana Shetty", initials: "MS", city: "bengaluru", bio: "Chaat carts and ghee roast, in that order.", credibility: 68, followers: 720, following: ["u08"] },
  { id: "u10", name: "Vikram Iyer", initials: "VI", city: "bengaluru", bio: "Thali historian. Will travel 20 km for a good oota.", credibility: 84, followers: 1950, following: ["u07"] },
  { id: "u11", name: "Tenzin Dolma", initials: "TD", city: "bengaluru", bio: "Momo snob. HSR and beyond.", credibility: 59, followers: 530, following: ["u12"] },
  { id: "u12", name: "Aditya Kulkarni", initials: "AK", city: "bengaluru", bio: "Weekend brunches and dessert crawls.", credibility: 42, followers: 260, following: ["u11"] },
  { id: "u24", name: "Nikhil Joshi", initials: "NJ", city: "bengaluru", bio: "Four cities, one rule: order what the regulars order.", credibility: 95, followers: 5420, following: ["u01", "u07", "u13", "u19"] },
  // Mumbai
  { id: "u13", name: "Zoya Merchant", initials: "ZM", city: "mumbai", bio: "Mohammed Ali Road after midnight is my happy place.", credibility: 89, followers: 3380, following: ["u18"] },
  { id: "u14", name: "Kunal Desai", initials: "KD", city: "mumbai", bio: "Vada pav ranker. Strong opinions on chutney.", credibility: 72, followers: 880, following: ["u15"] },
  { id: "u15", name: "Shruti Patil", initials: "SP", city: "mumbai", bio: "Malvani seafood or nothing.", credibility: 80, followers: 1620, following: ["u13"] },
  { id: "u16", name: "Farhan Shaikh", initials: "FA", city: "mumbai", bio: "Kebabs, rolls and the odd fancy dinner.", credibility: 66, followers: 610, following: ["u13"] },
  { id: "u17", name: "Neha Gokhale", initials: "NG", city: "mumbai", bio: "Udupi breakfasts and Matunga walks.", credibility: 55, followers: 390, following: ["u14"] },
  { id: "u18", name: "Darius Irani", initials: "DI", city: "mumbai", bio: "Third-generation Bandra. Parsi food defender.", credibility: 93, followers: 4010, following: ["u13", "u15"] },
  // Noida
  { id: "u19", name: "Ishaan Malhotra", initials: "IM", city: "noida", bio: "Chole bhature cartographer of the NCR.", credibility: 86, followers: 2240, following: ["u20"] },
  { id: "u20", name: "Simran Kaur", initials: "SK", city: "noida", bio: "Dhaba food and late-night parathas.", credibility: 79, followers: 1460, following: ["u19"] },
  { id: "u21", name: "Aman Tyagi", initials: "AT", city: "noida", bio: "Sector 62 night shifts, fuelled by momos.", credibility: 63, followers: 470, following: ["u22"] },
  { id: "u22", name: "Pooja Saxena", initials: "PS", city: "noida", bio: "Café hopper with a laptop.", credibility: 71, followers: 820, following: ["u19"] },
  { id: "u23", name: "Kabir Bhatia", initials: "KB", city: "noida", bio: "Rolls, kebabs and anything after 11 pm.", credibility: 50, followers: 300, following: ["u21"] },
  // More regulars
  { id: "u26", name: "Harsha Vardhan", initials: "HV", city: "hyderabad", bio: "Mess meals and midnight biryani. Kukatpally to Kothapet.", credibility: 83, followers: 1580, following: ["u01", "u03"] },
  { id: "u27", name: "Sana Ahmed", initials: "SA", city: "hyderabad", bio: "Old City breakfasts, every Sunday since 2019.", credibility: 87, followers: 2050, following: ["u02", "u05"] },
  { id: "u28", name: "Deepika Reddy", initials: "DR", city: "hyderabad", bio: "Cafés with good wifi and better cheesecake.", credibility: 64, followers: 640, following: ["u25"] },
  { id: "u29", name: "Manoj Kumar", initials: "MK", city: "hyderabad", bio: "Chaat carts are my love language.", credibility: 52, followers: 220, following: ["u06"] },
  { id: "u30", name: "Prithvi Rao", initials: "PR", city: "bengaluru", bio: "Military hotels and donne biryani, ranked weekly.", credibility: 88, followers: 2390, following: ["u07", "u10"] },
  { id: "u31", name: "Kavya Nair", initials: "KN", city: "bengaluru", bio: "Kerala kitchens and coastal everything.", credibility: 75, followers: 910, following: ["u08"] },
  { id: "u32", name: "Arnav Sinha", initials: "AS", city: "bengaluru", bio: "Taproom regular. Will judge your wings.", credibility: 58, followers: 430, following: ["u12"] },
  { id: "u33", name: "Ritu Bhandari", initials: "RB", city: "bengaluru", bio: "Bakeries before 9 am, gelato after 9 pm.", credibility: 70, followers: 760, following: ["u09"] },
  { id: "u34", name: "Aditi Kulkarni", initials: "AK", city: "mumbai", bio: "Khau gallis, chaat and cutting chai.", credibility: 82, followers: 1830, following: ["u14", "u17"] },
  { id: "u35", name: "Rehan Contractor", initials: "RC", city: "mumbai", bio: "Koliwada fish fry hunter.", credibility: 78, followers: 1270, following: ["u15"] },
  { id: "u36", name: "Mira Shah", initials: "MS", city: "mumbai", bio: "Thalis, Gujarati snacks and sweet endings.", credibility: 69, followers: 690, following: ["u34"] },
  { id: "u37", name: "Yash Thakkar", initials: "YT", city: "mumbai", bio: "Burgers and breweries, strictly after work.", credibility: 48, followers: 280, following: ["u16"] },
  { id: "u38", name: "Gurleen Sethi", initials: "GS", city: "noida", bio: "Chole kulche purist from Sector 32.", credibility: 84, followers: 1690, following: ["u19", "u20"] },
  { id: "u39", name: "Rahul Chauhan", initials: "RC", city: "noida", bio: "Momos, chaat and the occasional fancy dinner.", credibility: 66, followers: 540, following: ["u21"] },
  { id: "u40", name: "Tanvi Arora", initials: "TA", city: "noida", bio: "Work-from-café expert, Sector 50 to Gaur City.", credibility: 61, followers: 480, following: ["u22"] },
];
