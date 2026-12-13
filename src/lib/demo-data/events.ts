import type { AfroEvent } from "@/lib/content-model/types";

/**
 * Demo-safe fixtures. Nothing here is a confirmed official announcement:
 * every record carries `dataStatus` and the UI must label non-confirmed data.
 * Do not invent performers, venues, or prices. Leave them out until the team supplies them.
 */
export const demoEvents: AfroEvent[] = [
  {
    id: "evt-accra-ii-miami-2027",
    slug: "accra-ii-miami",
    title: "Accra II Miami",
    series: "Accra II Miami",
    summary:
      "A multi-event weekend linking Accra and Miami nightlife. Concept treatment; naming, lineup, and venues pending organizer confirmation.",
    timeZone: "America/New_York",
    schedule: { start: "2027-03-04T20:00:00-05:00", end: "2027-03-08T04:00:00-05:00" },
    venue: { name: "Venue to be confirmed", city: "Miami, FL" },
    visibility: "preview",
    override: "none",
    sales: "on-sale",
    tickets: { provider: "posh", url: "https://posh.vip/e/acctomia" },
    dataStatus: "concept",
    reviewNote:
      "March 4–7 dates and the Posh link come from the planning brief; the Posh page could not be machine-verified. Confirm the umbrella name (Accra II Miami vs Accra to Miami) and sub-events (The Highlife Party, Last Night in Accra).",
  },
  {
    id: "evt-afroplus-fest-2027",
    slug: "afro-plus-fest-2027",
    title: "Afro Plus Fest 2027",
    shortTitle: "Fest 2027",
    series: "Afro Plus Fest",
    summary: "The next Afro Plus Fest. Dates, lineup, and tickets will be announced by the Afro Plus team.",
    timeZone: "America/New_York",
    schedule: null,
    visibility: "published",
    override: "none",
    sales: "not-yet",
    dataStatus: "concept",
    reviewNote: "Replaces the stale festival ticket CTA until approved ticket data exists.",
  },
  {
    id: "evt-afroplus-fest-2026",
    slug: "afro-plus-fest-2026",
    title: "Afro Plus Fest 2026",
    series: "Afro Plus Fest",
    summary: "Archive record. Recap media and confirmed dates to be supplied by the team.",
    timeZone: "America/New_York",
    schedule: null,
    visibility: "archived",
    override: "none",
    sales: "closed",
    dataStatus: "placeholder",
    reviewNote: "Dates intentionally omitted until confirmed; do not guess.",
  },
];
