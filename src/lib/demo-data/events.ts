import type { AfroEvent } from "@/lib/content-model/types";
import { snapshotEvents } from "./festival-snapshot";
import { applyOverrides } from "./overrides";

/** Real event records from the festival app's public data snapshot, with owner corrections applied. */
export const demoEvents: AfroEvent[] = applyOverrides(snapshotEvents);

/**
 * Hypothetical ticket states for demonstrating how batches and sell-outs display.
 * These are NOT real sales figures. They always render under a "ticket-state examples" label.
 */
const scenarioBase: Omit<AfroEvent, "id" | "slug" | "title" | "tickets" | "sales"> = {
  summary: "Hypothetical ticket state for demonstration.",
  timeZone: "America/New_York",
  schedule: { start: "2027-09-03T16:00:00-04:00", end: "2027-09-07T00:00:00-04:00" },
  allDay: true,
  visibility: "published",
  override: "none",
  dataStatus: "concept",
};
const posh = "https://posh.vip/";

export const ticketScenarios: AfroEvent[] = [
  {
    ...scenarioBase, id: "scn-batch-on-sale", slug: "scn-batch-on-sale", title: "Batch on sale", sales: "on-sale",
    tickets: { provider: "posh", url: posh, batches: [
      { name: "Early Bird", state: "sold-out" }, { name: "Batch 1", state: "on-sale" }, { name: "Batch 2", state: "upcoming" },
    ] },
  },
  {
    ...scenarioBase, id: "scn-between-batches", slug: "scn-between-batches", title: "Between batches", sales: "sold-out",
    tickets: { provider: "posh", url: posh, signupUrl: "https://laylo.com/theafroplus", signupLabel: "Notify me", batches: [
      { name: "Early Bird", state: "sold-out" }, { name: "Batch 1", state: "sold-out" },
      { name: "Batch 2", state: "upcoming", releaseAt: "2027-06-05T12:00:00-04:00" },
    ] },
  },
  {
    ...scenarioBase, id: "scn-fully-sold-out", slug: "scn-fully-sold-out", title: "Fully sold out", sales: "sold-out",
    tickets: { provider: "posh", url: posh, batches: [
      { name: "Early Bird", state: "sold-out" }, { name: "Batch 1", state: "sold-out" }, { name: "Final Batch", state: "sold-out" },
    ] },
  },
  {
    ...scenarioBase, id: "scn-sold-out-simple", slug: "scn-sold-out-simple", title: "Sold out (no batch detail)", sales: "sold-out",
    tickets: { provider: "posh", url: posh },
  },
];
