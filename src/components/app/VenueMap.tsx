"use client";

import type { Place, PlaceCategory } from "@/lib/app/festival-data";

export const CATEGORY_COLORS: Record<PlaceCategory, string> = {
  stage: "#f4d90a", food: "#fb923c", drinks: "#f472b6", water: "#55b8dc", restroom: "#a1a1aa", medical: "#ef4444",
  accessibility: "#2a8ee6", entrance: "#34d399", services: "#c084fc", shopping: "#2dd4bf", vip: "#e7c873", activation: "#a78bfa",
};

/**
 * Schematic venue map plotted from the festival app's coordinates. Not a street map: it shows
 * relative positions. Every marker also appears in the list beside it, which is the accessible
 * equivalent (plan §15: map information in list form).
 */
export function VenueMap({ places, selectedId, onSelect, label }: {
  places: Place[]; selectedId?: string; onSelect: (p: Place) => void; label: string;
}) {
  if (!places.length) return null;
  const lats = places.map((p) => p.lat);
  const lngs = places.map((p) => p.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180); // longitude shrinks with latitude
  const w = Math.max((maxLng - minLng) * k, 1e-6);
  const h = Math.max(maxLat - minLat, 1e-6);
  const W = 1000;
  const H = Math.min(1100, Math.max(520, (W * h) / w));
  const pad = 60;
  const x = (lng: number) => pad + (((lng - minLng) * k) / w) * (W - 2 * pad);
  const y = (lat: number) => pad + ((maxLat - lat) / h) * (H - 2 * pad);

  return (
    <svg className="app-map" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={label}>
      <defs>
        <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M50 0H0V50" fill="none" stroke="currentColor" strokeOpacity=".08" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#grid)" />
      {places.map((p) => {
        const sel = p.id === selectedId;
        const r = p.category === "stage" ? 22 : 13;
        return (
          <g
            key={p.id}
            transform={`translate(${x(p.lng)} ${y(p.lat)})`}
            className={`app-marker${sel ? " is-selected" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={`${p.name}${p.hours ? `, ${p.hours}` : ""}`}
            aria-pressed={sel}
            onClick={() => onSelect(p)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(p);
              }
            }}
          >
            {sel && <circle r={r + 12} fill="none" stroke="#fff" strokeWidth="4" />}
            <circle r={r} fill={CATEGORY_COLORS[p.category]} stroke="#160827" strokeWidth="3" />
            {(p.category === "stage" || sel) && (
              <text y={-r - 10} textAnchor="middle" className="app-marker-label">{p.name}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
