import { describe, expect, it } from "vitest";
import { buildCalendar, foldLine } from "./ics";

describe("ics", () => {
  const ics = buildCalendar("Unikat", [
    { uid: "t1", date: "2026-12-31", title: "Essay, final; check", description: "Line 1\nLine 2", url: "https://example.com" },
  ], new Date("2026-11-02T10:00:00Z"));

  it("uses CRLF and all-day dates", () => {
    expect(ics.split("\r\n")).toContain("DTSTART;VALUE=DATE:20261231");
    expect(ics.split("\r\n")).toContain("DTEND;VALUE=DATE:20270101");
    expect(ics).toContain("DTSTAMP:20261102T100000Z");
  });
  it("escapes text", () => {
    expect(ics).toContain("SUMMARY:Essay\\, final\; check");
    expect(ics).toContain("DESCRIPTION:Line 1\\nLine 2");
  });
  it("folds long lines at 75 octets, including Polish letters", () => {
    const folded = foldLine("SUMMARY:" + "ż".repeat(60));
    for (const part of folded.split("\r\n")) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe("SUMMARY:" + "ż".repeat(60));
  });
});
