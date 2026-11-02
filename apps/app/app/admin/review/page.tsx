import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { formatDate } from "@/lib/dates";
import { getMessages } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";
import { approveUniversity, deleteRow, markSourceReviewed } from "./actions";

type Req = { id: string; type: string; title: string; source_url: string; evidence_quote: string | null };
type Round = { id: string; type: string; deadline: string; source_url: string | null; evidence_quote: string | null; published: boolean; requirements: Req[] };
type Prog = { id: string; name: string; application_system: string; source_url: string | null; evidence_quote: string | null; published: boolean; admission_rounds: Round[] };
type Uni = { id: string; name: string; country: string; published: boolean; cost_of_attendance: number | null; currency: string | null; source_url: string | null; evidence_quote: string | null; programmes: Prog[] };

function Evidence({ url, quote }: { url: string | null; quote: string | null }) {
  return (
    <div className="mt-1 text-xs">
      {quote ? <q className="text-foreground">{quote}</q> : <span className="text-warn">no quote</span>}{" "}
      {url ? <a href={url} target="_blank" rel="noopener noreferrer" className="text-muted underline">{new URL(url).hostname}</a> : <span className="text-warn">no source</span>}
    </div>
  );
}

export default async function ReviewPage() {
  const { supabase, profile } = await requireProfile();
  if (profile.role !== "admin") notFound();
  const { t } = await getMessages();

  const [{ data: unis }, { data: flagged }] = await Promise.all([
    supabase.from("universities")
      .select("id, name, country, published, cost_of_attendance, currency, source_url, evidence_quote, programmes(id, name, application_system, source_url, evidence_quote, published, admission_rounds(id, type, deadline, source_url, evidence_quote, published, requirements(id, type, title, source_url, evidence_quote)))")
      .order("name"),
    supabase.from("source_checks").select("*").eq("needs_review", true),
  ]);
  const drafts = ((unis ?? []) as Uni[]).filter((u) => !u.published || u.programmes.some((p) => !p.published || p.admission_rounds.some((r) => !r.published)));

  return (
    <Shell t={t} isAdmin>
      <h1 className="text-3xl font-semibold">Review</h1>
      <p className="mb-6 mt-2 text-sm text-muted">Every row below was found on the official page and its quote was matched by code. Read the quotes, then approve. Approving publishes it with today as the verified date.</p>

      {(flagged ?? []).length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 font-semibold">Source watch: pages that changed</h2>
          <ul className="space-y-2">
            {(flagged ?? []).map((f) => (
              <li key={f.url} className="card text-sm">
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="break-all underline">{f.url}</a>
                {f.error && <p className="text-warn">{f.error}</p>}
                {f.removed_facts?.length > 0 && <p className="text-warn">Removed: {f.removed_facts.join(", ")}</p>}
                {f.added_facts?.length > 0 && <p>Added: {f.added_facts.join(", ")}</p>}
                {f.missing_quotes?.length > 0 && <p className="text-warn">Quote gone: {f.missing_quotes.map((m: { quote: string }) => `"${m.quote}"`).join("; ")}</p>}
                <form action={markSourceReviewed.bind(null, f.url)} className="mt-2"><button className="btn-ghost">Checked, still correct</button></form>
              </li>
            ))}
          </ul>
        </section>
      )}

      {drafts.length === 0 && <p className="card text-muted">Nothing to review.</p>}
      <ul className="space-y-4">
        {drafts.map((u) => (
          <li key={u.id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{u.name} <span className="text-sm font-normal text-muted">{u.country}</span></p>
                {u.cost_of_attendance != null && <p className="text-sm">Cost: {Number(u.cost_of_attendance).toLocaleString("pl-PL")} {u.currency}</p>}
                <Evidence url={u.source_url} quote={u.evidence_quote} />
              </div>
              <form action={approveUniversity.bind(null, u.id)}><button className="btn shrink-0">Approve all</button></form>
            </div>
            {u.programmes.map((p) => (
              <div key={p.id} className="mt-4 border-t border-line pt-3">
                <p className="text-sm font-medium">{p.name} · {p.application_system}</p>
                <Evidence url={p.source_url} quote={p.evidence_quote} />
                {p.admission_rounds.map((r) => (
                  <div key={r.id} className="mt-3 pl-3">
                    <div className="flex justify-between gap-2 text-sm">
                      <span><strong>{r.type}</strong> {formatDate(r.deadline, "pl")}</span>
                      <form action={deleteRow.bind(null, "admission_rounds", r.id)}><button className="text-xs text-warn underline">delete</button></form>
                    </div>
                    <Evidence url={r.source_url} quote={r.evidence_quote} />
                    {r.requirements.map((q) => (
                      <div key={q.id} className="mt-2 pl-3 text-sm">
                        <div className="flex justify-between gap-2"><span>{q.type}: {q.title}</span>
                          <form action={deleteRow.bind(null, "requirements", q.id)}><button className="text-xs text-warn underline">delete</button></form></div>
                        <Evidence url={q.source_url} quote={q.evidence_quote} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
            <form action={deleteRow.bind(null, "universities", u.id)} className="mt-4"><button className="text-xs text-warn underline">Delete this university draft</button></form>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
