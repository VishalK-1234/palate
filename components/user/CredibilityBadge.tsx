import { ShieldCheck } from "lucide-react";

// Credibility score (0–100): verified visits, likes on reviews, and how early verdicts match the crowd
export function CredibilityBadge({ score, size = "sm" }: { score: number; size?: "sm" | "md" }) {
  const tier = score >= 85 ? "Top reviewer" : score >= 70 ? "Trusted" : score >= 50 ? "Regular" : "New";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-ink/90 font-semibold text-paper ${
        size === "md" ? "px-3 py-1 text-[13px]" : "px-2 py-0.5 text-[11.5px]"
      }`}
      title={`Credibility ${score}/100 (${tier}). Built from verified visits, likes on reviews and how early their verdicts match the crowd.`}
    >
      <ShieldCheck size={size === "md" ? 14 : 12} strokeWidth={2.4} />
      {score}
      <span className="font-normal opacity-75">{tier}</span>
    </span>
  );
}
