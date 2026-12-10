import Link from "next/link";
import { Shell } from "@/components/Shell";
import type { MatchResult } from "@/lib/ai/match";
import { formatDate, todayIn } from "@/lib/dates";
import { COUNTRIES, getMessages } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";
import { MatchForm } from "./MatchForm";

type Uni = { id: string; name: string; country: string; city: string | null; cost_of_attendance: number | null; currency: string | null;
  programmes: { admission_rounds: { deadline: string; published: boolean }[] }[] };

export default async function MatchPage({ searchParams }: PageProps<"/match">) {
  const { supabase, profile } = await requireProfile();
  const { locale, t } = await getMessages();
  const { run: runId, again } = await searchParams;

  let query = supabase.from("match_runs").select("id, result, created_at").order("created_at", { ascending: false }).limit(1);
  if (typeof runId === "string") query = supabase.from("match_runs").select("id, result, created_at").eq("id", runId).limit(1);
  const { data: runs } = again ? { data: [] } : await query;
  const run = runs?.[0] as { result: MatchResult; created_at: string } | undefined;

  if (!run) {
    return (
      <Shell t={t} isAdmin={profile.role === "admin"}>
        <h1 className="text-3xl font-semibold">{t.match.title}</h1>
        <p className="mb-6 mt-2 text-muted">{t.match.lead}</p>
        <MatchForm t={t.match} defaults={{
          major: profile.intended_major ?? "",
          grades: profile.predicted_grades?.text ?? "",
          tests: profile.tests?.[0]?.text ?? "",
        }} />
      </Shell>
    );
  }

  // Costs and deadlines come from the verified database, not from the model.
  const ids = run.result.picks.map((p) => p.university_id);
  const { data } = await supabase.from("universities")
    .select("id, name, country, city, cost_of_attendance, currency, programmes(admission_rounds(deadline, published))").in("id", ids);
  const unis = new Map(((data ?? []) as Uni[]).map((u) => [u.id, u]));
  const today = todayIn();
  const nextDeadline = (u: Uni) => u.programmes.flatMap((p) => p.admission_rounds).filter((r) => r.published && r.deadline >= today)
    .map((r) => r.deadline).sort()[0];

  return (
    <Shell t={t} isAdmin={profile.role === "admin"}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold">{t.match.resultTitle}</h1>
        <Link href="/match?again=1" className="btn-ghost shrink-0">{t.match.again}</Link>
      </div>
      <p className="card mb-6">{run.result.summary}</p>

      {(["reach", "match", "safety"] as const).map((fit) => {
        const picks = run.result.picks.filter((p) => p.fit === fit && unis.has(p.university_id));
        if (picks.length === 0) return null;
        return (
          <section key={fit} className="mb-8">
            <h2 className="mb-1 text-sm font-medium uppercase tracking-wide text-muted">{t.match.fit[fit]}</h2>
            <p className="mb-3 text-xs text-muted">{t.match.fitHint[fit]}</p>
            <ul className="space-y-2">
              {picks.map((p) => {
                const u = unis.get(p.university_id)!;
                const deadline = nextDeadline(u);
                return (
                  <li key={u.id}>
                    <Link href={`/universities/${u.id}`} className="card block hover:border-navy">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-sm text-muted">
                        {[u.city, COUNTRIES[u.country]?.[locale] ?? u.country].filter(Boolean).join(", ")}
                        {u.cost_of_attendance != null && ` · ${Number(u.cost_of_attendance).toLocaleString("pl-PL")} ${u.currency}`}
                        {deadline && ` · ${t.plan.deadline} ${formatDate(deadline, locale)}`}
                      </p>
                      <p className="mt-2 text-sm">{p.why}</p>
                      <p className="mt-1 text-sm text-muted">{p.watch_out}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {run.result.to_research.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-1 text-sm font-medium uppercase tracking-wide text-muted">{t.match.toResearch}</h2>
          <p className="mb-3 text-xs text-muted">{t.match.toResearchHint}</p>
          <ul className="space-y-2">
            {run.result.to_research.map((r) => (
              <li key={r.name} className="card border-dashed">
                <p className="font-medium">{r.name} <span className="text-sm font-normal text-muted">· {COUNTRIES[r.country]?.[locale] ?? r.country}</span></p>
                <p className="mt-1 text-sm">{r.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-xs text-muted">{t.match.disclaimer}</p>
    </Shell>
  );
}
