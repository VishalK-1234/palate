"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// Bottom sheet on mobile, centred dialog on desktop
export function Sheet({
  title,
  sub,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  sub?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // Portalled to <body> so no animated ancestor (clip-path, transform) can trap or clip it
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 backdrop-blur-[3px] md:items-center md:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        className={`flex max-h-[92dvh] w-full animate-rise flex-col rounded-t-[28px] bg-card shadow-lift ring-1 ring-line md:rounded-[28px] ${
          wide ? "md:max-w-2xl" : "md:max-w-md"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 pb-3 pt-5 md:px-6">
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold leading-tight">{title}</h2>
            {sub && <p className="mt-0.5 truncate text-[14px] text-muted">{sub}</p>}
          </div>
          <button onClick={onClose} className="-mr-1 rounded-full p-1.5 hover:bg-blush" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4 md:px-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
