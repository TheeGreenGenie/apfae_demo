/**
 * Shared content model for both Afro Plus properties.
 *
 * Lifecycle is deliberately split into independent fields (see PROJECT_PLAN.md §5):
 * - `visibility`  editorial state, stored
 * - `override`    operational postponement/cancellation, stored
 * - `sales`       ticket state, stored or sourced from Posh
 * - time phase    ALWAYS derived from `schedule` + current instant, never stored
 */

export type Visibility = "draft" | "preview" | "published" | "unlisted" | "archived";
export type ScheduleOverride = "none" | "postponed" | "cancelled";
export type SalesState = "not-yet" | "on-sale" | "sold-out" | "closed" | "external-only";
export type TimePhase = "upcoming" | "live" | "ended";

/**
 * How trustworthy a record is. Anything other than `confirmed` must be labeled in the UI.
 * - `provisional`: published by Afro Plus, but details (times, venue, tiers) are still pending.
 * - `concept`: demo-only material created for this pitch.
 * - `placeholder`: stand-in to be replaced.
 */
export type DataStatus = "confirmed" | "provisional" | "concept" | "placeholder";

/** Tickets are released in batches/tiers (Early Bird, Batch 1, Batch 2…). */
export type BatchState = "upcoming" | "on-sale" | "sold-out";

export interface TicketBatch {
  /** Free text, set per event by the team: "Early Bird", "Tier 2", "GA – Final Release", etc. */
  name: string;
  state: BatchState;
  /** ISO instant with offset, if the release time is announced. */
  releaseAt?: string;
  displayPrice?: string;
}

export interface EventSchedule {
  /** ISO 8601 instant WITH offset, e.g. "2027-03-04T21:00:00-05:00". */
  start: string;
  /** ISO 8601 instant WITH offset. Required so "live" and "ended" are decidable. */
  end: string;
  /** Optional doors time, ISO 8601 with offset. */
  doors?: string;
}

export interface Venue {
  name: string;
  address?: string;
  city?: string;
  coordinates?: { lat: number; lng: number };
  accessibilityNotes?: string;
}

export interface Performance {
  name: string;
  stage?: string;
  /** ISO instants with offset; absent when the set time is TBD. */
  start?: string;
  end?: string;
  imageUrl?: string;
}

export interface Tickets {
  provider: "posh" | "other";
  url?: string;
  poshEventId?: string;
  displayPrice?: string;
  tableUrl?: string;
  /** Secondary "more info" destination, e.g. a Linktree hub. Never presented as the ticket link. */
  infoUrl?: string;
  /** "Notify me"/mailing-list destination (e.g. Laylo) used before or between sales. */
  signupUrl?: string;
  signupLabel?: string;
  /**
   * Optional batch detail. When present it refines `sales`: a sold-out batch with another
   * batch still to come reads "Batch 1 sold out · Batch 2 coming soon" rather than a final "Sold out".
   */
  batches?: TicketBatch[];
}

export interface AfroEvent {
  /** Stable ID, independent of slug. */
  id: string;
  slug: string;
  title: string;
  shortTitle?: string;
  series?: string;
  summary: string;
  /** IANA timezone used for display and date-only logic. */
  timeZone: string;
  /** `null` means dates are TBA; the event is treated as upcoming. */
  schedule: EventSchedule | null;
  /** Dates known but times not: display dates only. */
  allDay?: boolean;
  /** Human label from the source system, e.g. "September 3–6, 2027" or "2028". Preferred for display when set. */
  dateLabel?: string;
  lineup?: Performance[];
  /** Sub-events of a multi-event weekend, e.g. Accra II Miami. */
  itinerary?: string[];
  posterUrl?: string;
  venue?: Venue;
  visibility: Visibility;
  override: ScheduleOverride;
  sales: SalesState;
  tickets?: Tickets;
  ageRestriction?: string;
  dataStatus: DataStatus;
  /** Free-text note for reviewers about what still needs confirmation. */
  reviewNote?: string;
}
