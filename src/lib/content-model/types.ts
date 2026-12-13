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

/** How trustworthy a record is. Anything other than `confirmed` must be labeled in the UI. */
export type DataStatus = "confirmed" | "concept" | "placeholder";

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
  city: string;
  coordinates?: { lat: number; lng: number };
  accessibilityNotes?: string;
}

export interface Tickets {
  provider: "posh" | "other";
  url?: string;
  poshEventId?: string;
  displayPrice?: string;
  tableUrl?: string;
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
