"use client";

// Leaflet touches `window`, so this file is only ever loaded in the browser (see SpotMapLoader)
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { Verdict } from "@/lib/types";
import { VERDICT_STYLE } from "@/lib/verdict";

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  verdict: Verdict | null;
  emoji: string;
}

// Coloured pins built from HTML, so no marker image files are needed
function pinIcon(pin: MapPin, active: boolean) {
  const color = pin.verdict ? VERDICT_STYLE[pin.verdict].hex : "#7d6370";
  const size = active ? 46 : 36;
  return L.divIcon({
    className: "palate-pin",
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 6],
    html: `<div style="position:relative;width:${size}px;height:${size + 8}px">
      <div style="width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};box-shadow:0 6px 14px -6px rgba(46,15,31,.6);border:3px solid #fff"></div>
      <div style="position:absolute;top:0;left:0;width:${size}px;height:${size}px;display:grid;place-items:center;font-size:${size * 0.45}px">${pin.emoji}</div>
    </div>`,
  });
}

const pickIcon = L.divIcon({
  className: "palate-pin",
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  html: `<div style="width:30px;height:30px;border-radius:50%;background:#6c2bb3;border:4px solid #fff;box-shadow:0 0 0 6px rgba(108,43,179,.25)"></div>`,
});

function Recenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

function ClickToPick({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function SpotMap({
  center,
  zoom,
  pins = [],
  activeId,
  onSelect,
  picked,
  onPick,
  className = "",
}: {
  center: [number, number];
  zoom: number;
  pins?: MapPin[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  picked?: [number, number] | null;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}) {
  return (
    <MapContainer center={center} zoom={zoom} className={className} scrollWheelZoom zoomControl={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Recenter center={center} zoom={zoom} />
      {pins.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={pinIcon(p, p.id === activeId)}
          zIndexOffset={p.id === activeId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
        />
      ))}
      {onPick && <ClickToPick onPick={onPick} />}
      {picked && <Marker position={picked} icon={pickIcon} />}
    </MapContainer>
  );
}
