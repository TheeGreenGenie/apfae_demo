import { describe, expect, it } from "vitest";
import { formatEventDate, getDisplayState, getTimePhase, parseInstant, sortEvents } from "./lifecycle";
import type { AfroEvent } from "./types";
import { demoEvents, ticketScenarios } from "@/lib/demo-data/events";

const base: AfroEvent = {
  id: "t1",
  slug: "t1",
  title: "Test Event",
  summary: "",
  timeZone: "America/New_York",
  schedule: { start: "2027-03-04T21:00:00-05:00", end: "2027-03-05T02:00:00-05:00" },
  visibility: "published",
  override: "none",
  sales: "on-sale",
  tickets: { provider: "posh", url: "https://example.com/t" },
  dataStatus: "placeholder",
};
const at = (iso: string) => new Date(iso);
const ev = (patch: Partial<AfroEvent>): AfroEvent => ({ ...base, ...patch });

describe("parseInstant", () => {
  it("rejects instants without an offset", () => {
    expect(() => parseInstant("2027-03-04T21:00:00")).toThrow(/offset/);
  });
  it("accepts Z and numeric offsets", () => {
    expect(parseInstant("2027-03-05T02:00:00Z")).toBe(parseInstant("2027-03-04T21:00:00-05:00"));
  });
});

describe("getTimePhase", () => {
  it("is upcoming one ms before start, live at start, ended at end", () => {
    expect(getTimePhase(base, at("2027-03-05T01:59:59.999Z"))).toBe("upcoming");
    expect(getTimePhase(base, at("2027-03-05T02:00:00Z"))).toBe("live");
    expect(getTimePhase(base, at("2027-03-05T07:00:00Z"))).toBe("ended");
  });
  it("handles events crossing local midnight and DST changes by instant", () => {
    // US DST begins 2027-03-14 02:00 local; event spans it.
    const dst = ev({ schedule: { start: "2027-03-14T00:00:00-05:00", end: "2027-03-14T04:00:00-04:00" } });
    expect(getTimePhase(dst, at("2027-03-14T06:30:00Z"))).toBe("live");
    expect(getTimePhase(dst, at("2027-03-14T08:00:00Z"))).toBe("ended");
  });
  it("treats TBA and postponed events as upcoming", () => {
    expect(getTimePhase(ev({ schedule: null }), at("2030-01-01T00:00:00Z"))).toBe("upcoming");
    expect(getTimePhase(ev({ override: "postponed" }), at("2030-01-01T00:00:00Z"))).toBe("upcoming");
  });
  it("rejects end before start", () => {
    const bad = ev({ schedule: { start: base.schedule!.end, end: base.schedule!.start } });
    expect(() => getTimePhase(bad, at("2027-01-01T00:00:00Z"))).toThrow();
  });
});

describe("getDisplayState", () => {
  const before = at("2027-02-01T00:00:00Z");
  const during = at("2027-03-05T03:00:00Z");
  const after = at("2027-04-01T00:00:00Z");

  it("offers tickets for an on-sale upcoming or live event", () => {
    expect(getDisplayState(base, before).ticketCta?.label).toBe("Get tickets");
    expect(getDisplayState(base, during)).toMatchObject({ badge: "Happening now", listing: "current" });
  });
  it("never offers tickets after the event ends, even if sales flag is stale", () => {
    expect(getDisplayState(base, after)).toMatchObject({ phase: "ended", listing: "past", ticketCta: null, badge: "Past event" });
  });
  it("hides tickets for sold-out, closed, not-yet, cancelled and postponed", () => {
    for (const patch of [{ sales: "sold-out" }, { sales: "closed" }, { sales: "not-yet" }, { override: "cancelled" }, { override: "postponed" }] as const) {
      expect(getDisplayState(ev(patch), before).ticketCta).toBeNull();
    }
    expect(getDisplayState(ev({ sales: "sold-out" }), before).badge).toBe("Sold out");
    expect(getDisplayState(ev({ override: "cancelled" }), before).badge).toBe("Cancelled");
  });
  it("hides drafts and unlisted unless reviewer preview is on", () => {
    expect(getDisplayState(ev({ visibility: "draft" }), before).listing).toBe("hidden");
    expect(getDisplayState(ev({ visibility: "draft" }), before, { includeDrafts: true }).listing).toBe("current");
    expect(getDisplayState(ev({ visibility: "unlisted" }), before).listing).toBe("hidden");
  });
  it("archived events are past with no CTA regardless of dates", () => {
    const s = getDisplayState(ev({ visibility: "archived", schedule: null }), before);
    expect(s).toMatchObject({ listing: "past", badge: "Past event", ticketCta: null });
  });
  it("TBA events read Coming soon", () => {
    expect(getDisplayState(ev({ schedule: null, sales: "not-yet" }), before).badge).toBe("Coming soon");
  });
});

describe("ticket batches", () => {
  const before = at("2027-02-01T00:00:00Z");
  const withBatches = (batches: NonNullable<AfroEvent["tickets"]>["batches"], extra = {}) =>
    ev({ tickets: { provider: "posh", url: "https://example.com/t", signupUrl: "https://example.com/n", batches, ...extra } });

  it("shows the batch currently on sale", () => {
    const s = getDisplayState(withBatches([{ name: "Early Bird", state: "sold-out" }, { name: "Batch 1", state: "on-sale" }]), before);
    expect(s.badge).toBe("On sale · Batch 1");
    expect(s.ticketCta?.label).toBe("Get tickets");
  });
  it("between batches: names the sold-out batch, the next release, and offers notify instead of buy", () => {
    const s = getDisplayState(withBatches([
      { name: "Batch 1", state: "sold-out" },
      { name: "Batch 2", state: "upcoming", releaseAt: "2027-02-05T12:00:00-05:00" },
    ]), before);
    expect(s.badge).toMatch(/^Batch 1 sold out · Batch 2 releases Fri, Feb 5.*12:00.*PM EST$/);
    expect(s.ticketCta?.label).toBe("Notify me");
  });
  it("a release time already in the past reads 'coming soon' rather than a stale date", () => {
    const s = getDisplayState(withBatches([{ name: "Batch 1", state: "sold-out" }, { name: "Batch 2", state: "upcoming", releaseAt: "2027-01-01T00:00:00Z" }]), before);
    expect(s.badge).toBe("Batch 1 sold out · Batch 2 coming soon");
  });
  it("uses whatever batch names the team sets", () => {
    const s = getDisplayState(withBatches([
      { name: "Tier 1 – Early Access", state: "sold-out" },
      { name: "GA Final Release", state: "upcoming" },
    ]), before);
    expect(s.badge).toBe("Tier 1 – Early Access sold out · GA Final Release coming soon");
    const live = getDisplayState(withBatches([{ name: "VIP Table Drop", state: "on-sale" }]), before);
    expect(live.badge).toBe("On sale · VIP Table Drop");
  });
  it("all batches sold out is a final Sold out with no action", () => {
    const s = getDisplayState(withBatches([{ name: "Batch 1", state: "sold-out" }, { name: "Batch 2", state: "sold-out" }]), before);
    expect(s).toMatchObject({ badge: "Sold out", ticketCta: null });
  });
  it("live events keep the Happening now badge but still sell if a batch is on sale", () => {
    const s = getDisplayState(withBatches([{ name: "Door", state: "on-sale" }]), at("2027-03-05T03:00:00Z"));
    expect(s).toMatchObject({ badge: "Happening now", ticketCta: { label: "Get tickets" } });
  });
  it("ended events never offer buy or notify", () => {
    const s = getDisplayState(withBatches([{ name: "Batch 2", state: "upcoming" }]), at("2027-04-01T00:00:00Z"));
    expect(s.ticketCta).toBeNull();
  });
  it("demo scenarios render their intended states", () => {
    const now = at("2027-01-01T00:00:00Z");
    expect(ticketScenarios.map((e) => getDisplayState(e, now).badge)).toEqual([
      "On sale · Batch 1",
      expect.stringMatching(/^Batch 1 sold out · Batch 2 releases /),
      "Sold out",
      "Sold out",
    ]);
  });
});

describe("festival snapshot adapter", () => {
  const byTitle = (t: string) => demoEvents.find((e) => e.title === t)!;
  const dec2026 = at("2026-12-12T12:00:00Z");

  it("every snapshot record yields a valid phase", () => {
    for (const e of demoEvents) expect(() => getTimePhase(e, new Date())).not.toThrow();
  });
  it("Fest 2026 is past despite the source still saying 'live'", () => {
    const s = getDisplayState(byTitle("Afro Plus Fest 2026"), dec2026);
    expect(s).toMatchObject({ phase: "ended", listing: "past", ticketCta: null });
    expect(byTitle("Afro Plus Fest 2026").lineup!.length).toBeGreaterThan(20);
  });
  it("Fest 2027 is upcoming, provisional, and offers sign-up rather than tickets", () => {
    const e = byTitle("Afro+ Fest 2027");
    const s = getDisplayState(e, dec2026);
    expect(e.dataStatus).toBe("provisional");
    expect(formatEventDate(e)).toBe("September 3–6, 2027");
    expect(s.ticketCta).toEqual({ label: "Sign Up for Updates", url: "https://laylo.com/theafroplus/pHeJ31" });
  });
  it("London 2028's year-long ordering span is not treated as a real schedule", () => {
    const e = byTitle("Afro+ London 2028");
    expect(e.schedule).toBeNull();
    expect(getTimePhase(e, at("2028-06-01T00:00:00Z"))).toBe("upcoming");
  });
  it("Accra II Miami sells via Posh, keeping the Linktree only as secondary info", () => {
    const e = byTitle("Accra II Miami: Ghana at 70");
    expect(e.itinerary).toContain("Thursday: Ghana Independence Live Stream");
    expect(getDisplayState(e, dec2026).ticketCta).toEqual({ label: "Get tickets", url: "https://posh.vip/e/acctomia?t=cb" });
    expect(e.tickets?.infoUrl).toBe("https://accratotheworld.com");
  });
  it("sorts current events by start and past events newest first", () => {
    const titles = sortEvents(demoEvents, dec2026).map((x) => x.event.title);
    expect(titles.slice(0, 3)).toEqual(["Accra II Miami: Ghana at 70", "Afro+ Fest 2027", "Afro+ London 2028"]);
    expect(titles.at(-1)).toBe("Afro Plus Fest 2026");
  });
});

describe("formatting", () => {
  it("formats in the event timezone with zone label", () => {
    expect(formatEventDate(base)).toMatch(/Mar 4, 2027.*9:00.*PM.*EST/);
    expect(formatEventDate(ev({ schedule: null }))).toBe("Dates to be announced");
  });
});

describe("engine-stable date strings", () => {
  const byTitle = (t: string) => demoEvents.find((e) => e.title === t)!;
  it("formats same-day, overnight and all-day ranges exactly", () => {
    expect(formatEventDate(byTitle("Terminal B: A Naija Homecoming"))).toBe("Sun, Oct 4, 2026, 3:00 – 9:00 PM EDT");
    expect(formatEventDate(byTitle("Young Jonn Live"))).toBe("Wed, Nov 25, 2026, 9:00 PM EST – Thu, Nov 26, 2026, 3:00 AM EST");
    expect(formatEventDate(byTitle("Afro Plus Fest 2026"))).toBe("September 4–6, 2026");
  });
  it("never emits narrow no-break spaces", () => {
    for (const e of demoEvents) expect(formatEventDate(e)).not.toMatch(/[\u202f\u2009]/);
  });
});
