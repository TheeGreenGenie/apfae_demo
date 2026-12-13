import type { AfroEvent } from "@/lib/content-model/types";

/**
 * Corrections from the project owner, applied on top of the festival-app snapshot.
 * Each entry says why it exists. These are also the fixes the source data needs.
 */
export const eventOverrides: Record<string, { reason: string; patch: Partial<AfroEvent> }> = {
  "accra-ii-miami-2027": {
    reason:
      "The source's ticket link (accratotheworld.com) is a Linktree hub, not the ticket page. Owner confirmed tickets are on Posh (2026-12-12).",
    patch: {
      sales: "on-sale",
      tickets: {
        provider: "posh",
        url: "https://posh.vip/e/acctomia?t=cb",
        poshEventId: "acctomia",
        infoUrl: "https://accratotheworld.com",
      },
    },
  },
};

export function applyOverrides(events: AfroEvent[]): AfroEvent[] {
  return events.map((e) => {
    const o = eventOverrides[e.slug];
    return o ? { ...e, ...o.patch } : e;
  });
}
