import { describe, expect, it } from "vitest";
import { quoteOnPage } from "./quote";
import { htmlToText } from "./facts";

describe("quoteOnPage", () => {
  const page = htmlToText("<p>The Regular Decision deadline is <b>January&nbsp;5</b>, 2027 \u2013 at 11:59\u00a0pm.</p>");
  it("finds the quote despite markup, spacing, case and dashes", () => {
    expect(quoteOnPage("regular decision deadline is January 5, 2027 - at 11:59 pm", page)).toBe(true);
  });
  it("rejects a changed date or a made-up sentence", () => {
    expect(quoteOnPage("Regular Decision deadline is January 6, 2027", page)).toBe(false);
    expect(quoteOnPage("Applications close on 1 January", page)).toBe(false);
  });
  it("rejects missing or tiny quotes", () => {
    expect(quoteOnPage(null, page)).toBe(false);
    expect(quoteOnPage("2027", page)).toBe(false);
  });
});
