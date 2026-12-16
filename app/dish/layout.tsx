import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dish ranking" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
