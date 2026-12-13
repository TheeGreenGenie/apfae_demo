import { describe, expect, it } from "vitest";
import { formatEventDate, getDisplayState, getTimePhase, parseInstant, sortEvents } from "./lifecycle";
import type { AfroEvent } from "./types";
import { demoEvents } from "@/lib/demo-data/events";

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

describe("sortEvents and formatting", () => {
  it("lists current by start with TBA last, then past", () => {
    const now = at("2027-01-01T00:00:00Z");
    const ids = sortEvents(demoEvents, now).map((x) => x.event.id);
    // Accra is `preview`, so hidden without includeDrafts.
    expect(ids).toEqual(["evt-afroplus-fest-2027", "evt-afroplus-fest-2026"]);
  });
  it("formats in the event timezone with zone label", () => {
    expect(formatEventDate(base)).toMatch(/Mar 4, 2027.*9:00.*PM.*EST/);
    expect(formatEventDate(ev({ schedule: null }))).toBe("Dates to be announced");
  });
  it("all demo fixtures have valid schedules", () => {
    for (const e of demoEvents) expect(() => getTimePhase(e, new Date())).not.toThrow();
  });
});
