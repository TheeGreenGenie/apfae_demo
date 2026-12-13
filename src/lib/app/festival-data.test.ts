import { describe, expect, it } from "vitest";
import { festivalData, findConflicts, nowNext, setStatus, visibleUpdates } from "./festival-data";

const fest = festivalData("44444444-4444-4444-4444-444444444444")!;

describe("festival data adapter", () => {
  it("loads 2026 sets, places, parking and updates", () => {
    expect(fest.sets.length).toBeGreaterThan(30);
    expect(fest.stages).toEqual(expect.arrayContaining(["Afro+ Legacy Stage", "Fan UP Unity Stage"]));
    expect(fest.places.every((p) => p.lat !== 0)).toBe(true);
    expect(fest.parking.length).toBeGreaterThan(10);
  });
  it("has no data for events without operational records", () => {
    expect(festivalData("nope")).toBeNull();
  });
});

describe("live-day logic", () => {
  const sat9pm = new Date("2026-09-05T21:00:00-04:00");
  it("reports now/next per stage", () => {
    const nn = nowNext(fest.sets, fest.stages, sat9pm);
    expect(nn.length).toBe(fest.stages.length);
    expect(nn.some((x) => x.now || x.next)).toBe(true);
  });
  it("classifies set status around boundaries", () => {
    const s = fest.sets[0]!;
    expect(setStatus(s, fest.sets, new Date(Date.parse(s.start) - 60 * 60_000))).not.toBe("live");
    expect(setStatus(s, fest.sets, new Date(Date.parse(s.start)))).toBe("live");
    expect(setStatus(s, fest.sets, new Date(Date.parse(s.end)))).toBe("done");
  });
  it("detects overlapping saved sets on different stages only", () => {
    const a = { id: "a", artist: "A", stage: "X", start: "2026-09-05T20:00:00-04:00", end: "2026-09-05T21:00:00-04:00", tier: 1 };
    const b = { ...a, id: "b", artist: "B", stage: "Y", start: "2026-09-05T20:30:00-04:00", end: "2026-09-05T21:30:00-04:00" };
    const c = { ...a, id: "c", artist: "C", stage: "X", start: "2026-09-05T21:00:00-04:00", end: "2026-09-05T22:00:00-04:00" };
    expect(findConflicts([a, b, c]).map(([x, y]) => x.id + y.id)).toEqual(["ab", "bc"]);
  });
  it("hides updates published after the demo clock", () => {
    const fri = visibleUpdates(fest.updates, new Date("2026-09-04T23:00:00-04:00"));
    const after = visibleUpdates(fest.updates, new Date("2026-09-08T00:00:00-04:00"));
    expect(fri.length).toBeLessThan(after.length);
    expect(after[0]!.pinned).toBe(true);
  });
});
