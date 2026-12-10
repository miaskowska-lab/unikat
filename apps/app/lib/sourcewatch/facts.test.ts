import { describe, expect, it } from "vitest";
import { compareFacts, extractFacts, htmlToText } from "./facts";

describe("source watch facts", () => {
  it("finds dates and amounts in English, Polish and Dutch", () => {
    const facts = extractFacts(
      "Apply by January 5, 2027. Early decision: 1 November 2026. Tuition $85,000 per year. " +
      "Termin: 15 stycznia 2027, koszt 85 000 zł. Deadline 15 januari 2027, fee €2,530. Updated 2026-10-01.",
    );
    expect(facts).toEqual(expect.arrayContaining([
      "january 5, 2027", "1 november 2026", "$85,000", "15 stycznia 2027", "85 000 zł", "15 januari 2027", "€2,530", "2026-10-01",
    ]));
  });

  it("ignores scripts, styles and markup", () => {
    const text = htmlToText("<style>.a{}</style><script>var d='1 March 2020'</script><p>Due&nbsp;<b>1 Dec 2026</b></p>");
    expect(extractFacts(text)).toEqual(["1 dec 2026"]);
  });

  it("decodes hex and named entities", () => {
    expect(htmlToText("<p>this isn&#x27;t needed &quot;now&quot; &ndash; LSE&#39;s</p>")).toBe("this isn't needed \"now\" - LSE's");
  });

  it("reports what changed", () => {
    const r = compareFacts(["1 november 2026", "$85,000"], ["$85,000", "3 november 2026"]);
    expect(r).toEqual({ added: ["3 november 2026"], removed: ["1 november 2026"], changed: true });
    expect(compareFacts(["a"], ["a"]).changed).toBe(false);
  });
});
