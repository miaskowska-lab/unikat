// Imports drafted university data as UNPUBLISHED rows, after a code check:
// every quote must appear on its official source page right now. Anything
// that fails is skipped and listed. Marta approves the rest in /admin/review.
//
// Usage: node --env-file=.env.local scripts/import-drafts.ts supabase/drafts/universities_2027.json

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { fetchPageText } from "../lib/sourcewatch/fetchPage.ts";
import { quoteOnPage } from "../lib/sourcewatch/quote.ts";

type Fact = { source_url: string | null; quote: string | null };
type Draft = {
  university: Fact & Record<string, unknown> & { name: string; country: string };
  programmes: (Fact & Record<string, unknown> & { name: string; application_system: string;
    rounds: (Fact & Record<string, unknown> & { type: string; deadline: string;
      requirements: (Fact & Record<string, unknown> & { type: string; title: string })[] })[] })[];
};

const file = process.argv[2];
if (!file) throw new Error("Pass the drafts JSON file");
const drafts: Draft[] = JSON.parse(readFileSync(file, "utf8"));
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

const pages = new Map<string, Promise<string | null>>();
const page = (url: string) => {
  if (!pages.has(url)) pages.set(url, fetchPageText(url).then((p) => (p.status < 400 ? p.text : null)).catch(() => null));
  return pages.get(url)!;
};
const skipped: string[] = [];
async function verified(f: Fact, what: string): Promise<boolean> {
  if (!f.source_url?.startsWith("https://") || !f.quote) { skipped.push(`${what}: no source or quote`); return false; }
  const text = await page(f.source_url);
  if (text === null) { skipped.push(`${what}: could not fetch ${f.source_url}`); return false; }
  if (!quoteOnPage(f.quote, text)) { skipped.push(`${what}: quote not on page ${f.source_url}`); return false; }
  return true;
}
const pick = <T extends object>(o: T, keys: string[]) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, (o as Record<string, unknown>)[k]]));

const counts = { universities: 0, programmes: 0, rounds: 0, requirements: 0 };
for (const d of drafts) {
  const u = d.university;
  const uOk = await verified(u, u.name);
  // The university row is kept even if its cost quote failed; cost fields are dropped then.
  const uRow = {
    ...pick(u, ["name", "country", "city", "website", "aid_policy_international", "npc_url"]),
    ...(uOk ? { ...pick(u, ["cost_of_attendance", "currency", "cost_year"]), source_url: u.source_url, evidence_quote: u.quote } : {}),
    published: false,
  };
  const { data: uni, error } = await db.from("universities").insert(uRow).select("id").single();
  if (error) { skipped.push(`${u.name}: ${error.message}`); continue; }
  counts.universities++;

  for (const p of d.programmes ?? []) {
    if (!(await verified(p, `${u.name} / ${p.name}`))) continue;
    const { data: prog, error: pe } = await db.from("programmes").insert({
      university_id: uni.id, ...pick(p, ["name", "application_system", "english_requirement", "curriculum_notes"]),
      source_url: p.source_url, evidence_quote: p.quote, published: false,
    }).select("id").single();
    if (pe) { skipped.push(`${p.name}: ${pe.message}`); continue; }
    counts.programmes++;

    for (const r of p.rounds ?? []) {
      if (!(await verified(r, `${u.name} / ${r.type}`))) continue;
      const { data: round, error: re } = await db.from("admission_rounds").insert({
        programme_id: prog.id, ...pick(r, ["type", "deadline", "deadline_time_note", "decision_date", "reply_by"]),
        source_url: r.source_url, evidence_quote: r.quote, published: false,
      }).select("id").single();
      if (re) { skipped.push(`${u.name} / ${r.type}: ${re.message}`); continue; }
      counts.rounds++;

      for (const q of r.requirements ?? []) {
        if (!(await verified(q, `${u.name} / ${r.type} / ${q.title}`))) continue;
        const { error: qe } = await db.from("requirements").insert({
          round_id: round.id, ...pick(q, ["type", "title", "details", "mandatory", "days_before_deadline"]),
          source_url: q.source_url, evidence_quote: q.quote,
          // Requirements need a date; this is the date the code check passed.
          // Approving in /admin/review resets it to the day Marta read it.
          verified_at: new Date().toISOString().slice(0, 10),
        });
        if (qe) skipped.push(`${q.title}: ${qe.message}`); else counts.requirements++;
      }
    }
  }
}
console.log("Imported as drafts:", counts);
if (skipped.length) console.log(`Skipped ${skipped.length}:\n- ${skipped.join("\n- ")}`);
