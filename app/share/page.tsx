"use client";

import Link from "next/link";
import { Suspense, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toPng } from "html-to-image";
import { ArrowLeft, Download, Share2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { dishName, dishStats, findSpot, lovedDishes, myVerdict, reviewsForSpot, spotVotes } from "@/lib/selectors";
import { topVerdict } from "@/lib/verdict";
import { slug } from "@/lib/format";
import type { Spot } from "@/lib/types";
import { ShareCard } from "@/components/share/ShareCard";
import { ProgressButton } from "@/components/motion/ProgressButton";
import { EmptyState } from "@/components/shell/Section";
import { RevealText } from "@/components/motion/RevealText";

export default function SharePage() {
  return (
    <Suspense>
      <ShareLoader />
    </Suspense>
  );
}

function ShareLoader() {
  const id = useSearchParams().get("id") ?? "";
  const { data } = useStore();
  const spot = findSpot(data, id);
  if (!spot)
    return (
      <div className="mt-10">
        <EmptyState title="Spot not found" />
      </div>
    );
  return <ShareView spot={spot} />;
}

function ShareView({ spot }: { spot: Spot }) {
  const { data } = useStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const reviews = useMemo(() => reviewsForSpot(data, spot.id), [data, spot.id]);
  const myVisit = reviews.find((r) => r.userId === "me");
  const mine = myVerdict(data, spot.id);
  const [mode, setMode] = useState<"mine" | "crowd">(mine ? "mine" : "crowd");

  const votes = spotVotes(spot, reviews, myVisit ? null : data.quickVerdicts[spot.id]);
  const crowdVerdict = topVerdict(votes) ?? "getit";
  const crowdOrder = lovedDishes(dishStats(spot, reviews))
    .slice(0, 2)
    .map((d) => d.name);
  const useMine = mode === "mine" && mine;
  const verdict = useMine ? mine : crowdVerdict;
  const order = useMine && myVisit?.recommendedOrder.length ? myVisit.recommendedOrder.map((d) => dishName(spot, reviews, d)) : crowdOrder;
  const byline = useMine ? "My verdict" : "The crowd says";

  // html-to-image can miss fonts on the first pass in Safari, so render twice
  const render = async () => {
    const node = cardRef.current!;
    const opts = { pixelRatio: 3, cacheBust: true, style: { borderRadius: "0" } };
    await toPng(node, opts);
    return toPng(node, opts);
  };

  const download = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const url = await render();
      const a = document.createElement("a");
      a.href = url;
      a.download = `palate-${slug(spot.name)}.png`;
      a.click();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const url = await render();
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], `palate-${slug(spot.name)}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${spot.name} on Palate` });
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <Link href={`/spot?id=${spot.id}`} className="inline-flex items-center gap-1 text-[14px] font-semibold text-muted hover:text-ink">
        <ArrowLeft size={16} /> {spot.name}
      </Link>
      <RevealText text="Share verdict card" className="mt-3 font-display text-[40px] leading-none" />
      <p className="mt-2 text-[15px] text-ink-soft">A square card for WhatsApp status or Instagram.</p>

      <div className="mt-5 inline-flex rounded-full bg-card p-1 ring-1 ring-line" role="tablist">
        {(["mine", "crowd"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            disabled={m === "mine" && !mine}
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-1.5 text-[14px] font-bold disabled:opacity-40 ${mode === m ? "bg-ink text-paper" : "text-ink-soft"}`}
          >
            {m === "mine" ? "My verdict" : "Crowd verdict"}
          </button>
        ))}
      </div>
      {!mine && (
        <p className="mt-2 text-[13px] text-muted">
          <Link href={`/spot?id=${spot.id}`} className="font-semibold text-musttry underline">
            Give your verdict
          </Link>{" "}
          to share your own card.
        </p>
      )}

      <div className="mt-5 flex justify-center">
        <ShareCard ref={cardRef} spot={spot} verdict={verdict} order={order} votes={votes} byline={byline} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <ProgressButton
          action={() => {
            download();
          }}
          busyLabel="Creating image"
          doneLabel="Downloaded"
          className="inline-flex h-12 items-center justify-center rounded-2xl bg-gold text-[15px] font-bold text-on-gold"
        >
          <Download size={18} /> Download PNG
        </ProgressButton>
        <button onClick={share} disabled={busy} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-card text-[15px] font-bold ring-1 ring-inset ring-line hover:bg-blush disabled:opacity-60">
          <Share2 size={18} /> Share
        </button>
      </div>
      {failed && (
        <p className="mt-3 rounded-xl bg-okay/15 px-3 py-2 text-center text-[13.5px] text-okay-ink">
          Couldn&apos;t create the image in this browser. Take a screenshot of the card instead.
        </p>
      )}
    </div>
  );
}
