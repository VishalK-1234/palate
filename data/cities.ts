import type { City, CityId } from "@/lib/types";

export const CITIES: City[] = [
  { id: "hyderabad", name: "Hyderabad", center: [17.415, 78.44], zoom: 12 },
  { id: "bengaluru", name: "Bengaluru", center: [12.965, 77.615], zoom: 12 },
  { id: "mumbai", name: "Mumbai", center: [19.03, 72.85], zoom: 11 },
  { id: "noida", name: "Noida", center: [28.565, 77.36], zoom: 12 },
];

export function cityName(id: CityId): string {
  return CITIES.find((c) => c.id === id)?.name ?? id;
}

export function getCity(id: CityId): City {
  return CITIES.find((c) => c.id === id) ?? CITIES[0];
}
