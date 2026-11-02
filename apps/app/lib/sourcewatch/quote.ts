// The code check behind every imported fact: the exact quote must appear on
// the official page. Case, whitespace, quote marks and dashes are normalised
// so formatting differences don't count, words and numbers do.

export function normaliseForQuote(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    // Stripping tags leaves "January 5 , 2027"; punctuation spacing doesn't count.
    .replace(/\s+([,.;:!?)])/g, "$1")
    .replace(/\(\s+/g, "(")
    .trim();
}

export function quoteOnPage(quote: string | null | undefined, pageText: string): boolean {
  if (!quote || quote.trim().length < 8) return false;
  return normaliseForQuote(pageText).includes(normaliseForQuote(quote));
}
