import { describe, expect, it } from "vitest";
import { tidy, toFaq, toSections, wix } from "./wix";

describe("wix content migration", () => {
  it("title-cases shouting headings but keeps acronyms", () => {
    expect(tidy("HEALTH & WELLNESS")).toBe("Health & Wellness");
    expect(tidy("ACCESSIBLE RFID ENTRY")).toBe("Accessible RFID Entry");
  });
  it("parses the 2026 FAQ into categories with answered questions", () => {
    const groups = toFaq(wix.faq2026!);
    const all = groups.flatMap((g) => g.entries);
    expect(all.length).toBeGreaterThan(35);
    expect(groups.map((g) => g.category)).toContain("Wristbands & Entry");
    const reentry = all.find((e) => e.q === "Is re-entry allowed?");
    expect(reentry?.a[0]).toMatchObject({ kind: "p", text: expect.stringMatching(/^No\./) });
    // the hours answer keeps its three day lines
    const hours = all.find((e) => e.q === "What are the festival hours?");
    expect(hours?.a.length).toBe(3);
  });
  it("splits guide pages into headed sections without Wix nav items", () => {
    const s = toSections(wix.accessibility!, { skipFirstHeading: true });
    expect(s.length).toBeGreaterThan(4);
    expect(JSON.stringify(s)).not.toMatch(/PILLARS OF AFRO/);
  });
});
