import { notFound } from "next/navigation";
import { Shell, SourceLink } from "@/components/Shell";
import { formatDate } from "@/lib/dates";
import { getMessages } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";
import { addApplication } from "@/app/plan/actions";

type Requirement = { id: string; type: string; title: string; details: string | null; mandatory: boolean; source_url: string; verified_at: string };
type Round = { id: string; type: string; deadline: string; deadline_time_note: string | null; decision_date: string | null; source_url: string; verified_at: string; requirements: Requirement[] };
type Programme = { id: string; name: string; application_system: string; english_requirement: string | null; curriculum_notes: string | null; source_url: string; verified_at: string; admission_rounds: Round[] };

const UUID = /^[0-9a-f-]{36}$/;

export default async function UniversityPage({ params }: PageProps<"/universities/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase, profile } = await requireProfile();
  const { locale, t } = await getMessages();

  const [{ data: uni }, { data: mine }] = await Promise.all([
    supabase.from("universities")
      .select("id, name, city, country, website, cost_of_attendance, cost_year, currency, source_url, verified_at, programmes(id, name, application_system, english_requirement, curriculum_notes, source_url, verified_at, admission_rounds(id, type, deadline, deadline_time_note, decision_date, source_url, verified_at, requirements(id, type, title, details, mandatory, source_url, verified_at)))")
      .eq("id", id).eq("published", true).maybeSingle(),
    supabase.from("applications").select("round_id"),
  ]);
  if (!uni) notFound();
  const inPlan = new Set((mine ?? []).map((a) => a.round_id));
  // RLS already hides unpublished rows; the query result is what students may see.
  const programmes = (uni.programmes ?? []) as Programme[];

  return (
    <Shell t={t} isAdmin={profile.role === "admin"}>
      <h1 className="text-3xl font-semibold">{uni.name}</h1>
      <p className="mt-1 text-muted">{uni.city}</p>
      {uni.cost_of_attendance != null && (
        <p className="mt-3 text-sm">
          {locale === "pl" ? "Czesne rocznie" : "Tuition per year"} {uni.cost_year ? `(${uni.cost_year})` : ""}:{" "}
          <strong>{Number(uni.cost_of_attendance).toLocaleString("pl-PL")} {uni.currency}</strong>{" "}
          <SourceLink url={uni.source_url} verifiedAt={uni.verified_at} label={t.plan.source} />
        </p>
      )}

      {programmes.map((p) => (
        <section key={p.id} className="mt-8">
          <h2 className="text-xl font-semibold">{p.name}</h2>
          <div className="mt-1 space-y-1 text-sm text-muted">
            {p.english_requirement && <p>{t.unis.english}: {p.english_requirement}</p>}
            {p.curriculum_notes && <p>{t.unis.curriculum}: {p.curriculum_notes}</p>}
            <SourceLink url={p.source_url} verifiedAt={p.verified_at} label={t.plan.source} />
          </div>
          <ul className="mt-4 space-y-3">
            {[...p.admission_rounds].sort((a, b) => a.deadline.localeCompare(b.deadline)).map((r) => (
              <li key={r.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{r.type}</p>
                    <p className="text-sm">
                      {t.plan.deadline}: <strong>{formatDate(r.deadline, locale)}</strong>
                      {r.deadline_time_note ? ` (${r.deadline_time_note})` : ""}
                    </p>
                    {r.decision_date && <p className="text-sm text-muted">{t.unis.decision}: {formatDate(r.decision_date, locale)}</p>}
                    <SourceLink url={r.source_url} verifiedAt={r.verified_at} label={t.plan.source} />
                  </div>
                  {inPlan.has(r.id)
                    ? <span className="text-sm text-muted">{t.unis.added}</span>
                    : <form action={addApplication.bind(null, r.id)}><button className="btn shrink-0">{t.unis.add}</button></form>}
                </div>
                {r.requirements.length > 0 && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm text-muted">{t.unis.requirements} ({r.requirements.length})</summary>
                    <ul className="mt-2 space-y-2 text-sm">
                      {r.requirements.map((q) => (
                        <li key={q.id}>
                          <p>{q.title}{q.mandatory ? "" : locale === "pl" ? " (opcjonalne)" : " (optional)"}</p>
                          {q.details && <p className="text-muted">{q.details}</p>}
                          <SourceLink url={q.source_url} verifiedAt={q.verified_at} label={t.plan.source} />
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Shell>
  );
}
