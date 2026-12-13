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

  const sales = describeSales(event, now);
  const isOver = phase === "ended" || event.visibility === "archived";

  let badge: string;
  if (event.override === "cancelled") badge = "Cancelled";
  else if (event.override === "postponed") badge = "Postponed";
  else if (isOver) badge = "Past event";
  else if (phase === "live") badge = "Happening now";
  else badge = sales.badge ?? (event.schedule ? "Upcoming" : "Coming soon");

  const canAct = event.override === "none" && !isOver && listing !== "past";
  const ticketCta = canAct ? sales.cta : null;

  return { phase, listing, badge, ticketCta };
}

type Cta = { label: string; url: string } | null;

/**
 * Sales badge + action, independent of time phase. Batch detail, when present, wins over the
 * coarse `sales` field so "Batch 1 sold out · Batch 2 coming soon" is distinct from a final "Sold out".
 */
export function describeSales(event: AfroEvent, now: Date): { badge?: string; cta: Cta } {
  const t = event.tickets;
  const buy: Cta = t?.url ? { label: "Get tickets", url: t.url } : null;
  const notify: Cta = t?.signupUrl ? { label: t.signupLabel ?? "Notify me", url: t.signupUrl } : null;

  const batches = t?.batches;
  if (batches && batches.length > 0) {
    const onSale = batches.find((b) => b.state === "on-sale");
    if (onSale) return { badge: `On sale · ${onSale.name}`, cta: buy };
    const next = batches.find((b) => b.state === "upcoming");
    const lastSold = [...batches].reverse().find((b) => b.state === "sold-out");
    if (next) {
      const release =
        next.releaseAt && parseInstant(next.releaseAt) > now.getTime()
          ? `releases ${formatInstant(next.releaseAt, event.timeZone)}`
          : "coming soon";
      const prefix = lastSold ? `${lastSold.name} sold out · ` : "";
      return { badge: `${prefix}${next.name} ${release}`, cta: notify };
    }
    return { badge: "Sold out", cta: null };
  }

  switch (event.sales) {
    case "on-sale":
      return { badge: "On sale", cta: buy };
    case "external-only":
      return { cta: t?.url ? { label: "Ticket info", url: t.url } : null };
    case "sold-out":
      return { badge: "Sold out", cta: null };
    case "closed":
      return { badge: "Sales closed", cta: null };
    case "not-yet":
      return { cta: notify };
  }
}

function formatInstant(iso: string, timeZone: string, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short",
  }).format(parseInstant(iso));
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
  if (event.dateLabel) return event.dateLabel;
  if (!event.schedule) return "Dates to be announced";
  if (event.allDay) {
    const d = new Intl.DateTimeFormat(locale, { timeZone: event.timeZone, month: "long", day: "numeric", year: "numeric" });
    // End instants for all-day spans are exclusive-ish (e.g. 23:59 or next-day 04:59); subtract 1 ms to stay on the last day.
    return d.formatRange(parseInstant(event.schedule.start), parseInstant(event.schedule.end) - 1);
  }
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
