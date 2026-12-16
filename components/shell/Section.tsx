import type { ReactNode } from "react";
import { RevealText } from "@/components/motion/RevealText";

export function Section({
  title,
  sub,
  action,
  children,
  className = "",
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`mt-9 ${className}`}>
      <div className="mb-3.5 flex items-end justify-between gap-3">
        <div>
          <RevealText as="h2" text={title} stagger={0.035} className="font-display text-[26px] leading-none md:text-[30px]" />
          {sub && <p className="mt-1.5 text-[14px] text-muted">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[24px] bg-card p-5 ring-1 ring-line md:p-6 ${className}`}>{children}</div>;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[24px] border-2 border-dashed border-line px-6 py-10 text-center">
      <p className="text-[17px] font-bold">{title}</p>
      {children && <div className="mt-2 text-[14px] text-muted">{children}</div>}
    </div>
  );
}
