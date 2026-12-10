import Link from "next/link";
import { Shell, SourceLink } from "@/components/Shell";
import { daysBetween, formatDate, todayIn } from "@/lib/dates";
import { getMessages } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";
import { removeApplication, setTaskStatus } from "./actions";
import { CopyLink } from "./CopyLink";

type Task = { id: string; title: string; details: string | null; link: string | null; kind: string; due_date: string; status: string };
type App = {
  id: string;
  admission_rounds: { type: string; deadline: string; deadline_time_note: string | null; source_url: string; verified_at: string;
    programmes: { name: string; universities: { name: string } } };
};

export default async function PlanPage() {
  const { supabase, profile } = await requireProfile();
  const { locale, t } = await getMessages();
  const today = todayIn();

  const [{ data: tasks }, { data: apps }] = await Promise.all([
    supabase.from("tasks").select("id, title, details, link, kind, due_date, status").order("due_date").order("title"),
    supabase.from("applications")
      .select("id, admission_rounds(type, deadline, deadline_time_note, source_url, verified_at, programmes(name, universities(name)))")
      .order("created_at"),
  ]);
  const todo = ((tasks ?? []) as Task[]).filter((x) => x.status === "todo");
  const done = ((tasks ?? []) as Task[]).filter((x) => x.status === "done");
  const applications = (apps ?? []) as unknown as App[];

  // Group open tasks by month.
  const months = new Map<string, Task[]>();
  for (const task of todo) {
    const key = task.due_date.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), task]);
  }
  const monthName = (ym: string) =>
    new Date(`${ym}-01T00:00:00Z`).toLocaleDateString(locale === "pl" ? "pl-PL" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const calendarUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/calendar/${profile.calendar_token}`;
  const cal = process.env.NEXT_PUBLIC_CAL_URL;

  return (
    <Shell t={t} isAdmin={profile.role === "admin"}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold">{t.plan.title}</h1>
        <Link href="/universities" className="btn-ghost shrink-0">{t.plan.addUniversity}</Link>
      </div>

      {applications.length === 0 && (
        <div className="card space-y-3">
          <p className="text-muted">{t.plan.empty}</p>
          <p>{t.plan.emptyMatch}</p>
          <Link href="/match" className="btn inline-block">{t.match.title}</Link>
        </div>
      )}

      {[...months.entries()].map(([ym, list]) => (
        <section key={ym} className="mb-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">{monthName(ym)}</h2>
          <ul className="space-y-2">
            {list.map((task) => {
              const left = daysBetween(today, task.due_date);
              return (
                <li key={task.id} className={`card flex items-start gap-4 ${task.kind === "mentor_check" ? "border-navy" : ""}`}>
                  <form action={setTaskStatus.bind(null, task.id, "done")}>
                    <button aria-label={t.plan.done} className="mt-1 h-5 w-5 rounded-full border-2 border-navy hover:bg-accent" />
                  </form>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{task.title}</p>
                    {task.details && <p className="mt-1 text-sm text-muted">{task.details}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className={left < 0 ? "font-medium text-warn" : left <= 7 ? "font-medium text-navy" : "text-muted"}>
                        {formatDate(task.due_date, locale)}
                        {left < 0 ? ` · ${t.plan.overdue}` : left <= 14 ? ` · ${left} ${locale === "pl" ? "dni" : "days"}` : ""}
                      </span>
                      {task.link && <SourceLink url={task.link} verifiedAt={null} label={task.kind === "requirement" ? t.plan.source : "Link"} />}
                      {task.kind === "mentor_check" && cal && (
                        <a href={cal} target="_blank" rel="noopener noreferrer" className="text-xs underline">{t.plan.mentor}</a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {applications.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">{t.plan.applications}</h2>
          <ul className="space-y-2">
            {applications.map((a) => (
              <li key={a.id} className="card">
                <p className="font-medium">{a.admission_rounds.programmes.universities.name}</p>
                <p className="text-sm text-muted">{a.admission_rounds.programmes.name} · {a.admission_rounds.type}</p>
                <p className="mt-1 text-sm">
                  {t.plan.deadline}: <strong>{formatDate(a.admission_rounds.deadline, locale)}</strong>
                  {a.admission_rounds.deadline_time_note ? ` (${a.admission_rounds.deadline_time_note})` : ""}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <SourceLink url={a.admission_rounds.source_url} verifiedAt={a.admission_rounds.verified_at} label={t.plan.source} />
                  <form action={removeApplication.bind(null, a.id)}>
                    <button className="text-xs text-muted underline hover:text-warn">{t.plan.remove}</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {applications.length > 0 && (
        <section className="card mb-8">
          <h2 className="font-medium">{t.plan.calendar}</h2>
          <p className="mb-3 mt-1 text-sm text-muted">{t.plan.calendarHint}</p>
          <CopyLink url={calendarUrl} label={t.plan.copy} />
        </section>
      )}

      {done.length > 0 && (
        <details className="mb-8">
          <summary className="cursor-pointer text-sm text-muted">{t.plan.finished} ({done.length})</summary>
          <ul className="mt-3 space-y-2">
            {done.map((task) => (
              <li key={task.id} className="flex items-center justify-between gap-4 text-sm text-muted">
                <span className="line-through">{task.title}</span>
                <form action={setTaskStatus.bind(null, task.id, "todo")}><button className="underline">{t.plan.undo}</button></form>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Shell>
  );
}
