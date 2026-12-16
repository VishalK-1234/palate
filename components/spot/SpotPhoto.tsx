"use client";

import { useState } from "react";
import { PHOTOS, photoUrl, type PhotoCat } from "@/data/photos";
import type { Spot } from "@/lib/types";
import { SpotCover } from "./SpotCover";

/**
 * Tries a list of Pexels photos in order and moves to the next one if a photo fails to load.
 * Calls onAllFailed (or renders nothing) if every candidate fails.
 */
export function FallbackImg({
  ids,
  width,
  className = "",
  onAllFailed,
  eager = false,
}: {
  ids: number[];
  width: number;
  className?: string;
  onAllFailed?: () => void;
  eager?: boolean;
}) {
  const [i, setI] = useState(0);
  if (i >= ids.length) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={ids[i]}
      src={photoUrl(ids[i], width)}
      alt=""
      loading={eager ? "eager" : "lazy"}
      onError={() => {
        if (i + 1 >= ids.length) onAllFailed?.();
        setI(i + 1);
      }}
      className={className}
    />
  );
}

// Candidate photos for a spot: its own photo first, then the rest of its category
export function photoCandidates(spot: Pick<Spot, "photo" | "photoCat">): number[] {
  if (!spot.photo) return [];
  const pool = spot.photoCat ? (PHOTOS[spot.photoCat as PhotoCat] ?? []) : [];
  const start = Math.max(0, pool.indexOf(spot.photo));
  const rotated = [...pool.slice(start), ...pool.slice(0, start)].filter((id) => id !== spot.photo);
  return [spot.photo, ...rotated].slice(0, 5);
}

// Real dish photo when the spot has one; the gradient + emoji cover if none loads
export function SpotPhoto({
  spot,
  className = "",
  width = 600,
  emojiSize,
  eager = false,
}: {
  spot: Pick<Spot, "cover" | "photo" | "photoCat" | "name">;
  className?: string;
  width?: number;
  emojiSize?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const ids = photoCandidates(spot);
  if (!ids.length || failed) return <SpotCover spot={spot} className={className} emojiSize={emojiSize} />;
  return (
    <div className={`relative overflow-hidden bg-blush ${className}`}>
      <FallbackImg
        ids={ids}
        width={width}
        eager={eager}
        onAllFailed={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}
