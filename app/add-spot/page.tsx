"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { useStore } from "@/lib/store";
import { cityName, getCity } from "@/data";
import { TYPE_LABEL, priceLevel, slug } from "@/lib/format";
import type { CoverTone, Diet, Spot, SpotType } from "@/lib/types";
import { emptyCounts } from "@/lib/verdict";
import { SpotMapLoader } from "@/components/map/SpotMapLoader";
import { CityPill } from "@/components/shell/AppNav";
import { Segmented } from "@/components/motion/Segmented";
import { ProgressButton } from "@/components/motion/ProgressButton";
import { RevealText } from "@/components/motion/RevealText";

const COVER: Record<SpotType, [string, CoverTone]> = {
  street: ["🛺", "chilli"],
  cafe: ["☕", "coconut"],
  qsr: ["🍟", "haldi"],
  casual: ["🍛", "saffron"],
  premium: ["🍽️", "jamun"],
};

// Unique id for a user-added spot (called from the save handler, not during render)
function newSpotId(name: string) {
  return `local-${slug(name)}-${Date.now().toString(36)}`;
}

export default function AddSpotPage() {
  const { addSpot, city: cityId } = useStore();
  const router = useRouter();
  const city = getCity(cityId);

  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState<SpotType>("street");
  const [cuisines, setCuisines] = useState("");
  const [price, setPrice] = useState<1 | 2 | 3 | 4>(1);
  const [diet, setDiet] = useState<Diet>("veg");
  const [open, setOpen] = useState("17:00");
  const [close, setClose] = useState("23:00");
  const [pin, setPin] = useState<[number, number] | null>(null);
  const [tried, setTried] = useState(false);

  const valid = name.trim() && area.trim() && pin;

  const check = () => {
    setTried(true);
    if (!valid || !pin) return false;
  };

  const save = () => {
    if (!valid || !pin) return;
    const [emoji, tone] = COVER[type];
    const spot: Spot = {
      id: newSpotId(name),
      name: name.trim(),
      city: city.id,
      area: area.trim(),
      address: `Pinned on map, ${area.trim()}`,
      lat: pin[0],
      lng: pin[1],
      type,
      cuisines: cuisines
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      price,
      diet,
      hours: { open, close },
      avgSpend: [0, 120, 350, 800, 2000][price],
      cover: { emoji, tone },
      photo: null,
      votes: emptyCounts(),
      verifiedVisits: 0,
      aiSummary: "Too new for a summary. It appears once a few people have logged visits.",
      menu: [],
      occasions: [],
      communityAdded: true,
      checkins: 0,
    };
    addSpot(spot);
    router.push(`/spot?id=${spot.id}`);
  };

  const input = "h-11 w-full rounded-xl bg-card px-3.5 text-[15.5px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-gold";
  const label = "mb-1.5 block text-[13.5px] font-bold text-ink-soft";
  const err = "mt-1 text-[13px] font-semibold text-okay-ink";

  return (
    <div className="mx-auto max-w-4xl">
      <RevealText text="Add a spot" className="font-display text-[40px] leading-none md:text-[52px]" />
      <p className="mt-2 text-[15px] text-ink-soft">
        Street carts and small places count. A new spot is confirmed after 3 independent check-ins.
      </p>
      <div className="mt-4 flex items-center gap-2 text-[14px] text-muted">
        Adding to <CityPill />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="space-y-4 rounded-[24px] bg-card p-5 ring-1 ring-line">
          <div>
            <label className={label} htmlFor="name">
              Name
            </label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Corner Chai Cart" className={input} />
            {tried && !name.trim() && <p className={err}>Add a name</p>}
          </div>
          <div>
            <label className={label} htmlFor="area">
              Area in {cityName(city.id)}
            </label>
            <input id="area" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Ameerpet" className={input} />
            {tried && !area.trim() && <p className={err}>Add the area</p>}
          </div>
          <div>
            <span className={label}>Type</span>
            <Segmented
              label="Type"
              value={type}
              onChange={setType}
              options={(Object.keys(TYPE_LABEL) as SpotType[]).map((t) => ({ value: t, label: TYPE_LABEL[t] }))}
            />
          </div>
          <div>
            <label className={label} htmlFor="cuisines">
              Cuisines
            </label>
            <input id="cuisines" value={cuisines} onChange={(e) => setCuisines(e.target.value)} placeholder="Comma separated, e.g. Chaat, Street food" className={input} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label} htmlFor="open">
                Opens
              </label>
              <input id="open" type="time" value={open} onChange={(e) => setOpen(e.target.value)} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="close">
                Closes
              </label>
              <input id="close" type="time" value={close} onChange={(e) => setClose(e.target.value)} className={input} />
            </div>
          </div>
          <div>
            <span className={label}>Price</span>
            <Segmented
              label="Price"
              className="grid grid-cols-4 gap-1.5"
              value={price}
              onChange={setPrice}
              options={([1, 2, 3, 4] as const).map((p) => ({ value: p, label: priceLevel(p) }))}
            />
          </div>
          <div>
            <span className={label}>Food</span>
            <Segmented<Diet>
              label="Food"
              className="grid grid-cols-3 gap-1.5"
              value={diet}
              onChange={setDiet}
              options={[
                { value: "veg", label: "Pure veg" },
                { value: "nonveg", label: "Non-veg" },
                { value: "both", label: "Both" },
              ]}
            />
          </div>
        </div>

        <div>
          <span className={label}>Pin it on the map</span>
          {/* isolate: keeps Leaflet's high z-index panes inside this box, under the sticky navbar */}
          <div className="relative isolate h-[360px] overflow-hidden rounded-[24px] ring-1 ring-line md:h-[calc(100%-28px)] md:min-h-[420px]">
            <SpotMapLoader key={city.id} center={city.center} zoom={city.zoom + 1} picked={pin} onPick={(lat, lng) => setPin([lat, lng])} className="h-full w-full" />
            {!pin && (
              <div className="pointer-events-none absolute inset-x-0 top-3 z-[500] mx-auto w-fit animate-bounce rounded-full bg-gold px-3.5 py-1.5 text-[13px] font-semibold text-on-gold shadow-soft [animation-duration:2s]">
                <MapPin size={14} className="mr-1 inline" /> Tap the map where the spot is
              </div>
            )}
          </div>
          {tried && !pin && <p className={err}>Drop a pin on the map</p>}
        </div>
      </div>

      <ProgressButton
        action={check}
        onDone={save}
        busyLabel="Adding the spot"
        doneLabel="Added"
        className="mt-6 h-14 w-full rounded-2xl bg-gold text-[17px] font-bold text-on-gold shadow-soft"
      >
        Add spot
      </ProgressButton>
    </div>
  );
}
