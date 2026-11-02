import { describe, expect, it } from "vitest";
import { addDays, daysBetween, formatDate, todayIn } from "./dates";

describe("dates", () => {
  it("crosses month and year ends", () => {
    expect(addDays("2027-01-05", -7)).toBe("2026-12-29");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });
  it("ignores daylight saving changes", () => {
    expect(daysBetween("2026-10-24", "2026-10-26")).toBe(2);
    expect(daysBetween("2027-03-27", "2027-03-29")).toBe(2);
  });
  it("rejects impossible dates", () => {
    expect(() => addDays("2027-02-30", 1)).toThrow();
  });
  it("uses Warsaw for today", () => {
    expect(todayIn("Europe/Warsaw", new Date("2026-11-01T23:30:00Z"))).toBe("2026-11-02");
  });
  it("formats Polish dates", () => {
    expect(formatDate("2027-01-05", "pl")).toBe("05.01.2027");
  });
});
