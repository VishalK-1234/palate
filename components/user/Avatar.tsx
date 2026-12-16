"use client";

import { useMemo } from "react";
import { createAvatar } from "@dicebear/core";
import * as notionists from "@dicebear/notionists";
import type { User } from "@/lib/types";

// Illustrated avatars (DiceBear "Notionists", CC0), generated in the browser from the user's id.
// Fictional users get drawn faces, never photos of real people.
const BACKGROUNDS = ["f2dadd", "fde2b8", "d9ecd0", "e4d6f5", "d3e9ee", "f9d5c4", "efe3cf"];
const cache = new Map<string, string>();

function avatarUri(seed: string): string {
  const hit = cache.get(seed);
  if (hit) return hit;
  const uri = createAvatar(notionists, { seed, backgroundColor: BACKGROUNDS, radius: 50 }).toDataUri();
  cache.set(seed, uri);
  return uri;
}

export function Avatar({ user, size = 40 }: { user: Pick<User, "id" | "initials" | "name">; size?: number }) {
  // Your own avatar follows the name you signed up with
  const seed = user.id === "me" ? `me-${user.name}` : user.id;
  const src = useMemo(() => avatarUri(seed), [seed]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className="inline-block shrink-0 rounded-full ring-1 ring-black/5"
      style={{ width: size, height: size }}
    />
  );
}
