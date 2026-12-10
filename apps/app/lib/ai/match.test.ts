import { describe, expect, it } from "vitest";
import { catalogueText, cleanResult, MAX_PICKS } from "./match";

describe("AI matcher guards", () => {
  it("keeps only catalogue picks, once each", () => {
    const pick = (id: string) => ({ university_id: id, fit: "match" as const, why: "w", watch_out: "o" });
    const r = cleanResult(
      { summary: "s", picks: [pick("a"), pick("invented"), pick("a"), pick("b")], to_research: [] },
      new Set(["a", "b"]),
    );
    expect(r.picks.map((p) => p.university_id)).toEqual(["a", "b"]);
  });

  it("caps the number of picks and unverified suggestions", () => {
    const ids = Array.from({ length: 12 }, (_, i) => `u${i}`);
    const r = cleanResult({
      summary: "s",
      picks: ids.map((id) => ({ university_id: id, fit: "reach" as const, why: "", watch_out: "" })),
      to_research: Array.from({ length: 9 }, () => ({ name: "X", country: "CH", why: "" })),
    }, new Set(ids));
    expect(r.picks).toHaveLength(MAX_PICKS);
    expect(r.to_research.length).toBeLessThanOrEqual(4);
  });

  it("lists verified facts only, and says when cost is missing", () => {
    const text = catalogueText([{
      id: "1", name: "TU Delft", country: "NL", city: "Delft", cost_of_attendance: null, currency: null, cost_year: null,
      aid_policy_international: "eu_low_tuition",
      programmes: [{ name: "BSc CSE", english_requirement: null, admission_rounds: [{ type: "NL_NUMERUS_FIXUS", deadline: "2027-01-15" }] }],
    }]);
    expect(text).toContain("id=1 | TU Delft | NL, Delft | tuition cost not verified");
    expect(text).toContain("BSc CSE [NL_NUMERUS_FIXUS 2027-01-15]");
  });
});
