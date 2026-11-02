import { isCron, sendEmail } from "@/lib/email";
import { compareFacts, extractFacts } from "@/lib/sourcewatch/facts";
import { fetchPageText } from "@/lib/sourcewatch/fetchPage";
import { quoteOnPage } from "@/lib/sourcewatch/quote";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 300;

// Daily: re-read every official page we cite. Flag it when the dates or
// amounts on it change, or when a quote we rely on is no longer there.
export async function GET(request: Request) {
  if (!isCron(request)) return new Response("Unauthorized", { status: 401 });
  const db = createAdminClient();
  const [{ data: cited }, { data: checks }] = await Promise.all([
    db.from("cited_sources").select("url, kind, row_id, evidence_quote"),
    db.from("source_checks").select("url, facts"),
  ]);
  const previous = new Map((checks ?? []).map((c) => [c.url, c.facts as string[]]));
  const byUrl = new Map<string, { kind: string; row_id: string; evidence_quote: string | null }[]>();
  for (const c of cited ?? []) byUrl.set(c.url, [...(byUrl.get(c.url) ?? []), c]);

  const flagged: string[] = [];
  const urls = [...byUrl.keys()];
  // A few pages at a time, politely.
  for (let i = 0; i < urls.length; i += 4) {
    await Promise.all(urls.slice(i, i + 4).map(async (url) => {
      const now = new Date().toISOString();
      try {
        const { status, text } = await fetchPageText(url);
        const facts = extractFacts(text);
        const before = previous.get(url);
        const diff = before ? compareFacts(before, facts) : { added: [], removed: [], changed: false };
        const missing = (byUrl.get(url) ?? []).filter((r) => r.evidence_quote && !quoteOnPage(r.evidence_quote, text));
        const needsReview = status >= 400 || diff.changed || missing.length > 0;
        await db.from("source_checks").upsert({
          url, facts, last_status: status, last_checked_at: now,
          ...(diff.changed ? { last_changed_at: now, added_facts: diff.added, removed_facts: diff.removed } : {}),
          missing_quotes: missing.map((m) => ({ kind: m.kind, row_id: m.row_id, quote: m.evidence_quote })),
          ...(needsReview ? { needs_review: true } : {}),
          error: status >= 400 ? `HTTP ${status}` : null,
        });
        if (needsReview) flagged.push(url);
      } catch (e) {
        await db.from("source_checks").upsert({ url, last_checked_at: now, error: String(e).slice(0, 300), needs_review: true });
        flagged.push(url);
      }
    }));
  }

  if (flagged.length > 0 && process.env.MENTOR_EMAIL) {
    const app = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.unikatedu.com";
    await sendEmail(process.env.MENTOR_EMAIL, `Source watch: ${flagged.length} page(s) to re-check`,
      `These official pages changed or a quote disappeared:\n\n${flagged.join("\n")}\n\nReview: ${app}/admin/review`);
  }
  return Response.json({ checked: urls.length, flagged: flagged.length });
}
