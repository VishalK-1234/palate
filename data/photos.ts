/**
 * Dish photos from Pexels (free to use under the Pexels licence, no attribution required).
 * Generic dish close-ups only: no photos of real restaurants or people.
 * Each spot gets one photo from its category, rotated so neighbours don't repeat.
 */
export type PhotoCat =
  | "biryani"
  | "southindian"
  | "chai"
  | "chaat"
  | "streetsnack"
  | "kebab"
  | "thali"
  | "curry"
  | "punjabi"
  | "momos"
  | "cafe"
  | "bakery"
  | "burger"
  | "dessert"
  | "seafood"
  | "finedining"
  | "sushi"
  | "bar"
  | "chinese"
  | "rolls"
  | "pizza"
  | "paratha"
  | "pavbhaji"
  | "meatcurry";

export const PHOTOS: Record<PhotoCat, number[]> = {
  biryani: [9738983, 35539325, 5695615, 5410401, 7394819, 28674660, 31537385, 8250738],
  southindian: [12392915, 20422138, 35539315, 37867687, 9619560, 20422133, 20422129, 20422126],
  chai: [37186989, 2697931, 20270270, 29650995, 18030044, 36326292],
  chaat: [13063312, 13063314, 30641912, 13063313, 32245780, 40000376, 12427783],
  streetsnack: [17433353, 34682732, 17433352, 32845310, 37153389, 36170557, 5031949, 17433337],
  kebab: [38579058, 37080242, 6522658, 7340982, 36895285, 9609836, 20371522],
  thali: [8148149, 32797056, 39977161, 35539324, 35008222, 36478888, 29148133],
  curry: [37295815, 40262820, 9738981, 10615283, 35158690, 29685054, 9609844],
  punjabi: [11818239, 31306976, 20422124, 36388454, 7364662],
  momos: [33670191, 41076413, 18803174, 3926123, 18803177, 36173262, 41076505],
  cafe: [4913342, 459489, 33216070, 997670, 39537967, 31139336],
  bakery: [27969785, 13425794, 20002837, 17581159, 39183541, 40600911],
  burger: [4109233, 23091813, 4571510, 4809146, 36869509, 9268664],
  dessert: [684968, 5061033, 5061192, 15811723, 5061195, 39193443, 34153206, 11484120],
  seafood: [35267272, 15059057, 33413491, 9609841, 10810652, 9832637, 35696919],
  finedining: [5491046, 23644633, 1327393, 24289165, 35546716, 22994309],
  sushi: [34313381, 28291554, 1028429, 17894247, 17894270, 28559483],
  bar: [35087284, 29319320, 36189465, 7841374, 1267289, 13229769, 27623973],
  chinese: [34170981, 9045147, 2764905, 34170982, 27135617, 3926135],
  rolls: [29173104, 2764885, 12737663, 12737661, 33430554, 40262789],
  pizza: [31596394, 9993754, 19786235, 32763320, 31094832, 6068717],
  paratha: [39833402, 40262799, 40262786, 39901232, 39833413, 10810650],
  pavbhaji: [7625089, 5410400, 34507155, 12365247, 18496583, 34507158],
  meatcurry: [29684989, 9609846, 28674690, 28674568, 34616638, 28674566],
};

export function photoUrl(id: number, width = 800): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

// Rotates through each category in order, so spots in the same city rarely share a photo
const counters: Partial<Record<PhotoCat, number>> = {};
export function nextPhoto(cat: PhotoCat): number {
  const list = PHOTOS[cat];
  const i = counters[cat] ?? 0;
  counters[cat] = i + 1;
  return list[i % list.length];
}
