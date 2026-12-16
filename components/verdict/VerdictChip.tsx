import type { Verdict } from "@/lib/types";
import { VERDICT_LABEL, VERDICT_STYLE } from "@/lib/verdict";

// The one verdict chip used everywhere in the app
export function VerdictChip({
  verdict,
  size = "md",
  suffix,
  solid = false,
}: {
  verdict: Verdict;
  size?: "sm" | "md" | "lg";
  suffix?: string;
  solid?: boolean; // filled version for dark backgrounds
}) {
  const s = VERDICT_STYLE[verdict];
  const sizes = {
    sm: "gap-1 px-2 py-0.5 text-[11.5px]",
    md: "gap-1.5 px-2.5 py-1 text-[13px]",
    lg: "gap-2 px-3.5 py-1.5 text-[15px]",
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full font-bold ${solid ? `${s.bar} ${s.on}` : `ring-1 ring-inset ${s.chip}`} ${sizes[size]}`}
    >
      <span className={`rounded-full ${solid ? "bg-current opacity-60" : s.dot} ${size === "lg" ? "h-2.5 w-2.5" : "h-2 w-2"}`} />
      {VERDICT_LABEL[verdict]}
      {suffix && <span className="font-semibold opacity-80">{suffix}</span>}
    </span>
  );
}
