"use client";

import { CITIES } from "@/data";
import { PHOTOS } from "@/data/photos";
import { FallbackImg } from "@/components/spot/SpotPhoto";
import type { CityId } from "@/lib/types";
import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

// Signature dish photos for each city (falls through to the next if one fails to load)
const CITY_PHOTO: Record<CityId, number[]> = {
  hyderabad: PHOTOS.biryani,
  bengaluru: [20422138, ...PHOTOS.southindian],
  mumbai: PHOTOS.streetsnack,
  noida: PHOTOS.punjabi,
};

const CITY_LINE: Record<CityId, string> = {
  hyderabad: "Biryani, Irani chai, haleem",
  bengaluru: "Benne dosa, filter coffee, taprooms",
  mumbai: "Vada pav, seafood, pav bhaji",
  noida: "Chole bhature, momos, rolls",
};

export function CityGrid({ value, onPick }: { value: CityId | null; onPick: (c: CityId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4">
      {CITIES.map((c, i) => {
        const on = value === c.id;
        // Focus staging: once a city is picked, the others step back
        const dim = value !== null && !on;
        return (
          <motion.button
            key={c.id}
            onClick={() => onPick(c.id)}
            aria-pressed={on}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: dim ? 0.55 : 1, y: 0, scale: on ? 1.015 : 1 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 28, delay: i * 0.06 }}
            className={`group relative aspect-[5/4] overflow-hidden rounded-[24px] text-left transition-shadow ${
              on ? "shadow-lift ring-[3px] ring-gold" : "ring-1 ring-line hover:shadow-soft"
            }`}
          >
            <span className="absolute inset-0 bg-gradient-to-br from-[#ffd59a] to-[#a45a2e]" />
            <FallbackImg
              ids={CITY_PHOTO[c.id].slice(0, 5)}
              width={600}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <span className="absolute inset-x-4 bottom-4 text-white md:inset-x-5 md:bottom-5">
              <span className="block font-display text-[24px] leading-none md:text-[30px]">{c.name}</span>
              <span className="mt-1.5 block text-[12.5px] leading-snug text-white/80 md:text-[13.5px]">{CITY_LINE[c.id]}</span>
            </span>
            <AnimatePresence>
              {on && (
                <motion.span
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 520, damping: 20 }}
                  className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-gold text-on-gold shadow-soft"
                >
                  <Check size={17} strokeWidth={3} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}
