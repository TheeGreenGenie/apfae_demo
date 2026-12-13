import type { AfroEvent, TimePhase } from "./types";

const OFFSET_RE = /(Z|[+-]\d{2}:\d{2})$/;

/** Parse an ISO instant, rejecting strings without an explicit offset (they are ambiguous). */
export function parseInstant(iso: string): number {
  if (!OFFSET_RE.test(iso)) {
    throw new Error(`Instant "${iso}" has no UTC offset; event times must be unambiguous.`);
  }
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`Invalid instant "${iso}".`);
  return ms;
}

/** Derived time phase. TBA (no schedule) and postponed events are always upcoming. */
export function getTimePhase(event: AfroEvent, now: Date): TimePhase {
  if (!event.schedule || event.override === "postponed") return "upcoming";
  const t = now.getTime();
  const start = parseInstant(event.schedule.start);
  const end = parseInstant(event.schedule.end);
  if (end <= start) throw new Error(`Event ${event.id} ends before it starts.`);
  if (t < start) return "upcoming";
  if (t < end) return "live";
  return "ended";
}

export type Listing = "current" | "past" | "hidden";

export interface DisplayState {
  phase: TimePhase;
  /** Where the event appears in index pages. `hidden` events have no listing (unlisted may still have a detail page). */
  listing: Listing;
  /** Human-readable status. Always text, never color alone. */
  badge: string;
  /** Present only when a ticket action is genuinely available. */
  ticketCta: { label: string; url: string } | null;
}

export interface DisplayOptions {
  /** Reviewer preview: show draft/preview records (still labeled). */
  includeDrafts?: boolean;
}

export function getDisplayState(
  event: AfroEvent,
  now: Date,
  options: DisplayOptions = {},
): DisplayState {
  const phase = getTimePhase(event, now);

  let listing: Listing;
  switch (event.visibility) {
    case "draft":
    case "preview":
      listing = options.includeDrafts ? (phase === "ended" ? "past" : "current") : "hidden";
      break;
    case "unlisted":
      listing = "hidden";
      break;
    case "archived":
      listing = "past";
      break;
    case "published":
      listing = phase === "ended" ? "past" : "current";
      break;
  }

  let badge: string;
  if (event.override === "cancelled") badge = "Cancelled";
  else if (event.override === "postponed") badge = "Postponed";
  else if (phase === "ended" || event.visibility === "archived") badge = "Past event";
  else if (phase === "live") badge = "Happening now";
  else if (!event.schedule) badge = "Coming soon";
  else if (event.sales === "sold-out") badge = "Sold out";
  else if (event.sales === "on-sale") badge = "On sale";
  else if (event.sales === "closed") badge = "Sales closed";
  else badge = "Upcoming";

  const url = event.tickets?.url;
  const canSell =
    url !== undefined &&
    event.override === "none" &&
    phase !== "ended" &&
    listing !== "past" &&
    (event.sales === "on-sale" || event.sales === "external-only");
  const ticketCta = canSell
    ? { label: event.sales === "external-only" ? "Ticket info" : "Get tickets", url }
    : null;

  return { phase, listing, badge, ticketCta };
}

/** Upcoming/live first by start (TBA last), then past events newest first. */
export function sortEvents(
  events: AfroEvent[],
  now: Date,
  options: DisplayOptions = {},
): { event: AfroEvent; state: DisplayState }[] {
  // Unknown start sorts last among current events and oldest among past ones.
  const key = (e: AfroEvent) => (e.schedule ? parseInstant(e.schedule.start) : Infinity);
  const pastKey = (e: AfroEvent) => (e.schedule ? parseInstant(e.schedule.start) : -Infinity);
  const withState = events.map((event) => ({ event, state: getDisplayState(event, now, options) }));
  const current = withState.filter((x) => x.state.listing === "current").sort((a, b) => key(a.event) - key(b.event));
  const past = withState.filter((x) => x.state.listing === "past").sort((a, b) => pastKey(b.event) - pastKey(a.event));
  return [...current, ...past];
}

/** Format a schedule in the event's own timezone, with the zone shown explicitly. */
export function formatEventDate(event: AfroEvent, locale = "en-US"): string {
  if (!event.schedule) return "Dates to be announced";
  const fmt = new Intl.DateTimeFormat(locale, {
    timeZone: event.timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  return fmt.formatRange(parseInstant(event.schedule.start), parseInstant(event.schedule.end));
}
