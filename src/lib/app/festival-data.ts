/**
 * Live-day festival data for the app concepts, adapted from the festival-app snapshot.
 * Only Afro+ Fest 2026 has operational data (sets, map, parking, updates); other events get
 * honest empty states until their data exists.
 */
import artistsRaw from "../../../data/festival-snapshot/artists.json";
import placesRaw from "../../../data/festival-snapshot/festival_map_locations.json";
import updatesRaw from "../../../data/festival-snapshot/festival_updates.json";
import lotsRaw from "../../../data/festival-snapshot/parking_lots.json";
import parkingRaw from "../../../data/festival-snapshot/parking_settings.json";
import sponsorsRaw from "../../../data/festival-snapshot/sponsors.json";
import media from "../../../data/festival-snapshot/_media.json";
import { formatClock, formatDay } from "@/lib/content-model/lifecycle";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const img = (p: string | null) => {
  const m = p ? (media as Record<string, { src: string }>)[p] : undefined;
  return m ? `${BASE}${m.src}` : undefined;
};

export interface SetItem { id: string; artist: string; stage: string; start: string; end: string; imageUrl?: string; tier: number }
export type PlaceCategory =
  | "stage" | "food" | "drinks" | "water" | "restroom" | "medical" | "accessibility" | "entrance" | "services" | "shopping" | "vip" | "activation";
export interface Place { id: string; name: string; category: PlaceCategory; rawCategory: string; lat: number; lng: number; hours?: string; description?: string; district?: string }
export interface Update { id: string; title: string; message: string; priority: "normal" | "high" | "urgent"; category: string; publishedAt: string; pinned: boolean }
export interface ParkingLot { code: string; name: string; pass: string; walkMinutes?: number; accessible: boolean; rv: boolean; tailgating: boolean; description: string }
export interface FestivalData {
  eventId: string;
  timeZone: string;
  sets: SetItem[];
  stages: string[];
  places: Place[];
  updates: Update[];
  parking: ParkingLot[];
  parkingInfo: { purchaseUrl?: string; headline?: string; body?: string; accessible?: string; rideshare?: string };
  sponsors: { name: string; tier: string }[];
}

const CATEGORY: Record<string, PlaceCategory> = {
  stage: "stage", food: "food", beverage: "drinks", water: "water", restroom: "restroom", medical: "medical",
  accessibility: "accessibility", entrance: "entrance", exit: "entrance", box_office: "services", guest_services: "services",
  marketplace: "shopping", merchandise: "shopping", vip: "vip", platinum: "vip", carnival: "activation", sponsor: "activation",
};

export const PLACE_LABELS: Record<PlaceCategory, string> = {
  stage: "Stages", food: "Food", drinks: "Bars", water: "Water", restroom: "Restrooms", medical: "Medical",
  accessibility: "Accessibility", entrance: "Entrances & exits", services: "Box office & help", shopping: "Market & merch",
  vip: "VIP", activation: "Activations",
};

type Row = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

function build(eventId: string): FestivalData {
  const sets = (artistsRaw as Row[])
    .filter((a) => a.event_id === eventId && a.published && !a.deleted_at && a.start_time && a.end_time && !a.time_tbd)
    .map((a) => ({
      id: String(a.id), artist: String(a.name), stage: s(a.stage) ?? "Stage TBA",
      start: String(a.revised_start_time ?? a.start_time), end: String(a.end_time),
      imageUrl: img(a.image_url as string | null), tier: Number(a.tier ?? 3),
    }))
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

  const places = (placesRaw as Row[])
    .filter((p) => p.event_id === eventId && p.published && !p.deleted_at && p.visibility !== "private")
    .filter((p) => typeof p.latitude === "number" && typeof p.longitude === "number" && p.latitude !== 0) // one source row sits at 0,0
    .map((p) => ({
      id: String(p.id), name: String(p.business_name), rawCategory: String(p.category),
      category: CATEGORY[String(p.category)] ?? "services",
      lat: Number(p.latitude), lng: Number(p.longitude), hours: s(p.operating_hours), description: s(p.description), district: s(p.district_key),
    }));

  const updates = (updatesRaw as Row[])
    .filter((u) => u.event_id === eventId && u.status === "published" && !u.deleted_at && u.published_at)
    .map((u) => ({
      id: String(u.id), title: String(u.title), message: String(u.message ?? "").trim(),
      priority: (u.priority === "high" || u.priority === "urgent" ? u.priority : "normal") as Update["priority"],
      category: String(u.category ?? "general"), publishedAt: String(u.published_at), pinned: !!u.pinned,
    }))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const parking = (lotsRaw as Row[])
    .filter((l) => l.event_id === eventId && l.published && !l.hidden && !l.deleted_at)
    .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
    .map((l) => ({
      code: String(l.lot_code), name: String(l.name), pass: String(l.pass_type), walkMinutes: (l.walk_minutes as number | null) ?? undefined,
      accessible: !!l.accessible, rv: !!l.rv, tailgating: !!l.tailgating, description: String(l.description ?? ""),
    }));

  const ps = (parkingRaw as Row[]).find((p) => p.event_id === eventId);
  return {
    eventId,
    timeZone: "America/New_York",
    sets,
    stages: [...new Set(sets.map((x) => x.stage))],
    places,
    updates,
    parking,
    parkingInfo: {
      purchaseUrl: s(ps?.purchase_url), headline: s(ps?.guidance_headline), body: s(ps?.guidance_body),
      accessible: s(ps?.accessible_info), rideshare: s(ps?.rideshare_info),
    },
    sponsors: (sponsorsRaw as Row[]).filter((x) => x.event_id === eventId && x.published).map((x) => ({ name: String(x.name), tier: String(x.tier) })),
  };
}

const FEST_2026_ID = "44444444-4444-4444-4444-444444444444";
const cache = new Map<string, FestivalData>();
export function festivalData(eventId: string): FestivalData | null {
  if (eventId !== FEST_2026_ID) return null;
  if (!cache.has(eventId)) cache.set(eventId, build(eventId));
  return cache.get(eventId)!;
}

// ---- Time helpers shared by both app concepts ------------------------------------------------

export type SetStatus = "live" | "next" | "soon" | "later" | "done";

/** Live now, up next on that stage, starting within 30 min, later, or done. */
export function setStatus(set: SetItem, all: SetItem[], now: Date): SetStatus {
  const t = now.getTime();
  const start = Date.parse(set.start);
  const end = Date.parse(set.end);
  if (t >= end) return "done";
  if (t >= start) return "live";
  const nextOnStage = all.filter((x) => x.stage === set.stage && Date.parse(x.start) > t).sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
  if (nextOnStage?.id === set.id) return "next";
  return start - t <= 30 * 60_000 ? "soon" : "later";
}

/** Per stage: what's playing now and what's next. */
export function nowNext(sets: SetItem[], stages: string[], now: Date) {
  const t = now.getTime();
  return stages.map((stage) => {
    const onStage = sets.filter((x) => x.stage === stage);
    return {
      stage,
      now: onStage.find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end)),
      next: onStage.filter((x) => Date.parse(x.start) > t).sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0],
    };
  });
}

/** Saved sets that overlap in time (you can't be at two stages at once). */
export function findConflicts(saved: SetItem[]): [SetItem, SetItem][] {
  const sorted = [...saved].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const out: [SetItem, SetItem][] = [];
  for (let i = 0; i < sorted.length; i++)
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i]!;
      const b = sorted[j]!;
      if (Date.parse(b.start) >= Date.parse(a.end)) break;
      if (a.stage !== b.stage) out.push([a, b]);
    }
  return out;
}

/** Updates already published at `now`, pinned first, newest first. */
export function visibleUpdates(updates: Update[], now: Date): Update[] {
  return updates
    .filter((u) => Date.parse(u.publishedAt) <= now.getTime())
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export const directionsLinks = (p: { lat: number; lng: number; name: string }) => ({
  google: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`,
  apple: `https://maps.apple.com/?daddr=${p.lat},${p.lng}&q=${encodeURIComponent(p.name)}`,
  uber: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${p.lat}&dropoff[longitude]=${p.lng}&dropoff[nickname]=${encodeURIComponent(p.name)}`,
});

/** "at 9:17 PM" today, otherwise "Sunday at 4:50 PM". */
export function whenLabel(iso: string, now: Date, tz: string): string {
  const sameDay = formatDay(iso, tz) === formatDay(now.toISOString(), tz);
  return sameDay ? `at ${formatClock(iso, tz)}` : `${formatDay(iso, tz).split(",")[0]} at ${formatClock(iso, tz)}`;
}

/** Event-specific accent colours for themed hubs; navigation placement never changes. */
export function eventTheme(slug: string, series?: string): { accent: string; accent2: string; glow: string } {
  if (slug.startsWith("accra")) return { accent: "#ff3d9a", accent2: "#22d3ee", glow: "#ff8a00" };
  if (slug.includes("london")) return { accent: "#55b8dc", accent2: "#f4d90a", glow: "#2a8ee6" };
  if (series === "Afro Plus Fest" || slug.includes("fest")) return { accent: "#f4d90a", accent2: "#b46cff", glow: "#8212bd" };
  return { accent: "#c084fc", accent2: "#f4d90a", glow: "#740868" };
}
