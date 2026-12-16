"use client";

import { useStore } from "@/lib/store";
import { ProfileView } from "@/components/profile/ProfileView";

export default function ProfilePage() {
  const { me } = useStore();
  return <ProfileView user={me} />;
}
