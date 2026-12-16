import { Heart, Leaf, Users, Zap } from "lucide-react";
import type { OccasionOrder } from "@/lib/selectors";

const ICONS: Record<string, typeof Heart> = { "For 2": Heart, Group: Users, "Veg only": Leaf, "Quick bite": Zap };

export function OccasionOrders({ orders }: { orders: OccasionOrder[] }) {
  if (!orders.length) return <p className="text-[14px] text-muted">Not enough visits yet.</p>;
  return (
    <ul className="space-y-2.5">
      {orders.map((o) => {
        const Icon = ICONS[o.label] ?? Heart;
        return (
          <li key={o.label} className="flex gap-3 rounded-2xl ring-1 ring-inset ring-line p-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush text-ink">
              <Icon size={17} />
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-bold">{o.label}</p>
              <p className="text-[14.5px] leading-snug text-ink-soft">{o.dishes.join(" + ")}</p>
              <p className="mt-0.5 text-[12px] text-muted">{o.hint}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
