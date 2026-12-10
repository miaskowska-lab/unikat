// Source watch: pull the facts that matter (dates and money amounts) out of
// an official page, so we can tell when a deadline or a cost changed without
// being fooled by banners, cookie notices or rotating news on the page.

const MONTHS_EN = "january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec";
const MONTHS_PL = "stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia";
const MONTHS_NL = "januari|februari|maart|mei|juni|juli|augustus|oktober";

const PATTERNS: RegExp[] = [
  // 1 November 2026, 1 Nov, 15 stycznia 2027
  new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:${MONTHS_EN}|${MONTHS_PL}|${MONTHS_NL})\\.?(?:\\s+\\d{4})?\\b`, "giu"),
  // November 1, 2026 / Nov 1
  new RegExp(`\\b(?:${MONTHS_EN})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?\\b`, "giu"),
  // 2026-11-01, 01.11.2026, 1/11/2026
  /\b\d{4}-\d{2}-\d{2}\b/g,
  /\b\d{1,2}[./]\d{1,2}[./]\d{4}\b/g,
  // $85,000  €2,530  £9,535  85 000 zł  DKK 45,000  2.530 EUR
  /[$€£]\s?\d{1,3}(?:[ ,.]\d{3})+(?:\.\d{2})?|[$€£]\s?\d{3,}/g,
  /\b\d{1,3}(?:[ ,.\u00a0]\d{3})+\s?(?:zł|PLN|EUR|USD|GBP|DKK|CAD)(?!\p{L})/giu,
  /\b(?:PLN|EUR|USD|GBP|DKK|CAD)\s?\d{1,3}(?:[ ,.]\d{3})+\b/gi,
];

export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&pound;/g, "£")
    .replace(/&euro;/g, "€")
    .replace(/&quot;/g, '"')
    .replace(/&(apos|rsquo|lsquo);/g, "'")
    .replace(/&(ndash|mdash);/g, "-")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFacts(text: string): string[] {
  const found = new Set<string>();
  for (const re of PATTERNS) {
    for (const m of text.matchAll(re)) {
      found.add(m[0].toLowerCase().replace(/\s+/g, " ").replace(/\u00a0/g, " ").trim());
    }
  }
  return [...found].sort();
}

export function compareFacts(before: string[], after: string[]) {
  const a = new Set(before);
  const b = new Set(after);
  const added = after.filter((f) => !a.has(f));
  const removed = before.filter((f) => !b.has(f));
  return { added, removed, changed: added.length > 0 || removed.length > 0 };
}
