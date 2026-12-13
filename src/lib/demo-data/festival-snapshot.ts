import type { AfroEvent, Performance } from "@/lib/content-model/types";
import afroEventsRaw from "../../../data/festival-snapshot/afro_events.json";
import festivalsRaw from "../../../data/festival-snapshot/events.json";
import artistsRaw from "../../../data/festival-snapshot/artists.json";
import summary from "../../../data/festival-snapshot/_summary.json";
import media from "../../../data/festival-snapshot/_media.json";

/**
 * Adapter from the live festival app's public tables (snapshot taken with
 * scripts/snapshot-festival-data.mjs) to the shared content model.
 * Production would do this mapping in the backend; the demo does it at build time.
 */

export const SNAPSHOT_TAKEN_AT: string = summary.takenAt;

// Images are served from the demo's own copies (scripts/fetch-snapshot-media.py), never hotlinked.
// Anything missing from the manifest (e.g. broken in the source) falls back to a placeholder.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const asset = (path: string | null | undefined) => {
  if (!path) return undefined;
  const local = (media as Record<string, { src: string }>)[path];
  return local ? `${BASE}${local.src}` : undefined;
};

interface AfroEventRow {
  id: string; slug: string; title: string; description: string | null;
  starts_at: string; ends_at: string; timezone: string;
  venue: string | null; address: string | null;
  lineup: string[] | null; itinerary: { day?: string; title?: string; at?: string }[] | null;
  ticket_url: string | null; ticket_label: string | null;
  artwork_url: string | null; status: string; date_label: string | null;
  times_pending: boolean | null; internal_notes: string | null; category: string | null;
}

const DAY = 86_400_000;
const SIGNUP_RE = /sign up|list|notify|updates|waitlist/i;
const PENDING_RE = /awaiting|pending|unannounced|tbc|tba/i;

export function mapAfroEvent(e: AfroEventRow): AfroEvent {
  const span = Date.parse(e.ends_at) - Date.parse(e.starts_at);
  // The source stores "2028" as a Jan 1–Dec 31 span "for ordering only". A span that long is not
  // a real schedule; treating it as one would show the event as "live" all year.
  const placeholderSpan = span > 14 * DAY;
  const isSignup = !!e.ticket_label && SIGNUP_RE.test(e.ticket_label);
  const provisional = !!e.times_pending || (!!e.internal_notes && PENDING_RE.test(e.internal_notes));

  return {
    id: e.id,
    slug: e.slug,
    title: e.title,
    series: e.category ?? undefined,
    summary: e.description ?? "",
    timeZone: e.timezone,
    schedule: placeholderSpan ? null : { start: e.starts_at, end: e.ends_at },
    allDay: !!e.times_pending,
    dateLabel: e.date_label ?? undefined,
    venue: e.venue ? { name: e.venue, address: e.address ?? undefined } : undefined,
    visibility: e.status === "published" ? "published" : e.status === "archived" ? "archived" : "draft",
    override: "none",
    // Inventory/batch state is not in this table; in production it comes from Posh.
    sales: isSignup ? "not-yet" : "external-only",
    tickets: e.ticket_url
      ? isSignup
        ? { provider: "other", signupUrl: e.ticket_url, signupLabel: e.ticket_label ?? undefined }
        : { provider: e.ticket_url.includes("posh.vip") ? "posh" : "other", url: e.ticket_url }
      : undefined,
    lineup: (e.lineup ?? []).filter(Boolean).map((name) => ({ name })),
    itinerary: (e.itinerary ?? [])
      .filter((i) => i.title)
      .map((i) => (i.day && !/\d/.test(i.day) ? `${i.day}: ${i.title}` : i.title!)),
    posterUrl: asset(e.artwork_url),
    dataStatus: provisional ? "provisional" : "confirmed",
    reviewNote: e.internal_notes ?? undefined,
  };
}

interface FestivalRow { id: string; name: string; slug: string; start_date: string; end_date: string; timezone: string }
interface ArtistRow {
  name: string; stage: string | null; start_time: string | null; end_time: string | null;
  image_url: string | null; published: boolean; deleted_at: string | null; event_id: string; time_tbd: boolean;
}

/** The 2026 festival lives in separate `events` + `artists` tables in the source app. */
export function mapFestival(f: FestivalRow, artists: ArtistRow[]): AfroEvent {
  const sets = artists
    .filter((a) => a.event_id === f.id && a.published && !a.deleted_at)
    .sort((a, b) => Date.parse(a.start_time ?? "") - Date.parse(b.start_time ?? ""));
  const lineup: Performance[] = sets.map((a) => ({
    name: a.name,
    stage: a.stage ?? undefined,
    start: a.time_tbd ? undefined : a.start_time ?? undefined,
    end: a.time_tbd ? undefined : a.end_time ?? undefined,
    imageUrl: asset(a.image_url),
  }));
  // Dates are date-only in the source; span local midnight to the day after end_date (DC is UTC-4 in September).
  const start = `${f.start_date}T00:00:00-04:00`;
  const dayAfterEnd = new Date(Date.parse(`${f.end_date}T00:00:00-04:00`) + DAY);
  const lastSetEnd = Math.max(...sets.map((a) => Date.parse(a.end_time ?? "") || 0));
  const end = new Date(Math.max(dayAfterEnd.getTime(), lastSetEnd)).toISOString();
  const year = f.start_date.slice(0, 4);

  return {
    id: f.id,
    slug: `${f.slug}-${year}`,
    title: `${f.name} ${year}`,
    series: "Afro Plus Fest",
    summary: `Labor Day Weekend ${year}, Washington, DC.`,
    timeZone: f.timezone,
    schedule: { start, end },
    allDay: true,
    venue: { name: "Washington, DC" },
    // Source still says status "live" months after the festival; phase is derived from dates instead.
    visibility: "published",
    override: "none",
    sales: "closed",
    lineup,
    dataStatus: "confirmed",
  };
}

export const snapshotEvents: AfroEvent[] = [
  ...(afroEventsRaw as AfroEventRow[]).map(mapAfroEvent),
  ...(festivalsRaw as FestivalRow[]).map((f) => mapFestival(f, artistsRaw as ArtistRow[])),
];
