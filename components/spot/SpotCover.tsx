import type { CoverTone, Spot } from "@/lib/types";

// Gradient + emoji placeholder instead of photos of real places
export const TONES: Record<CoverTone, [string, string]> = {
  saffron: ["#ffd59a", "#f08a3c"],
  leaf: ["#d4ecc4", "#5a9e64"],
  chilli: ["#ffc0ae", "#d8462c"],
  jamun: ["#dcc6f2", "#7a49b5"],
  haldi: ["#fff0b3", "#e8a40f"],
  masala: ["#f2cfae", "#a45a2e"],
  coconut: ["#f6efe4", "#c6b195"],
  sea: ["#c4e6e8", "#368c98"],
  rose: ["#fcd6df", "#d65f7f"],
  night: ["#5a4580", "#201338"],
};

export function SpotCover({
  spot,
  className = "",
  emojiSize = "text-5xl",
}: {
  spot: Pick<Spot, "cover">;
  className?: string;
  emojiSize?: string;
}) {
  const [from, to] = TONES[spot.cover.tone] ?? TONES.saffron;
  return (
    <div
      className={`relative grid place-items-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 120% at 20% 10%, ${from} 0%, ${to} 100%)` }}
      aria-hidden
    >
      <span
        className="pointer-events-none absolute -right-6 -bottom-8 text-[9rem] leading-none opacity-15 blur-[1px]"
        style={{ transform: "rotate(-14deg)" }}
      >
        {spot.cover.emoji}
      </span>
      <span className={`relative leading-none drop-shadow-[0_6px_10px_rgba(46,15,31,0.25)] ${emojiSize}`}>
        {spot.cover.emoji}
      </span>
    </div>
  );
}
