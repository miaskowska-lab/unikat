// The deadline engine. Pure: the same applications, profile and day always
// give the same plan, so it can be rebuilt at any time (a new application, a
// deadline that moved) without losing what the student already finished.

import { addDays, minDate, type ISODate } from "../dates";
import { CSS_PROFILE_POLICIES, MENTOR_CHECK_DAYS, SYSTEM_STEPS, type ApplicationSystem } from "./systemTasks";

export type Locale = "pl" | "en";

export type PlanRequirement = {
  id: string;
  type: string;
  title: string;
  details?: string | null;
  mandatory: boolean;
  days_before_deadline: number;
  source_url: string;
};

export type PlanApplication = {
  id: string;
  deadline: ISODate;
  roundType: string;
  programmeName: string;
  universityName: string;
  system: ApplicationSystem;
  aidPolicy?: string | null;
  npcUrl?: string | null;
  requirements: PlanRequirement[];
};

export type PlannedTest = { type: string; status: "planned" | "taken" };

export type TaskDraft = {
  key: string;
  applicationId: string | null;
  requirementId: string | null;
  title: string;
  details: string | null;
  link: string | null;
  kind: "requirement" | "system" | "test" | "mentor_check";
  dueDate: ISODate;
  /** True when the ideal date had already passed and the task was moved to today. */
  late: boolean;
};

const TEST_LINKS: Record<string, string> = {
  SAT: "https://satsuite.collegeboard.org/sat/registration",
  ACT: "https://www.act.org/",
  IELTS: "https://ielts.org/",
  TOEFL: "https://www.ets.org/toefl.html",
  DET: "https://englishtest.duolingo.com/",
};
const TEST_DAYS_BEFORE = 75;

/** Due date that is never in the past and never after the deadline. */
function due(deadline: ISODate, daysBefore: number, today: ISODate): { dueDate: ISODate; late: boolean } {
  const ideal = addDays(deadline, -daysBefore);
  if (ideal >= today) return { dueDate: ideal, late: false };
  return { dueDate: minDate(today, deadline), late: true };
}

function label(app: PlanApplication): string {
  return `${app.universityName} (${app.roundType})`;
}

export function buildPlan(apps: PlanApplication[], tests: PlannedTest[], today: ISODate, locale: Locale): TaskDraft[] {
  const drafts = new Map<string, TaskDraft>();

  // User-level steps take the earliest deadline among applications that need them.
  const put = (d: TaskDraft) => {
    const prev = drafts.get(d.key);
    if (!prev || d.dueDate < prev.dueDate) drafts.set(d.key, d);
  };

  const sorted = [...apps].sort((a, b) => a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id));

  for (const app of sorted) {
    for (const r of app.requirements) {
      put({
        key: `app:${app.id}:req:${r.id}`,
        applicationId: app.id,
        requirementId: r.id,
        title: `${r.title} · ${label(app)}`,
        details: r.mandatory ? r.details ?? null : [locale === "pl" ? "Opcjonalne." : "Optional.", r.details].filter(Boolean).join(" "),
        link: r.source_url,
        kind: "requirement",
        ...due(app.deadline, r.days_before_deadline, today),
      });
    }

    for (const step of SYSTEM_STEPS[app.system]) {
      const perUser = step.scope === "user";
      put({
        key: perUser ? `sys:${app.system}:${step.id}` : `app:${app.id}:sys:${step.id}`,
        applicationId: perUser ? null : app.id,
        requirementId: null,
        title: perUser ? step.title[locale] : `${step.title[locale]} · ${label(app)}`,
        details: null,
        link: step.link || null,
        kind: "system",
        ...due(app.deadline, step.daysBefore, today),
      });
    }

    if (app.aidPolicy && CSS_PROFILE_POLICIES.has(app.aidPolicy)) {
      put({
        key: `aid:${app.id}:css_check`,
        applicationId: app.id,
        requirementId: null,
        title: locale === "pl"
          ? `Sprawdź, czy ${app.universityName} wymaga CSS Profile i jakie ma terminy pomocy finansowej`
          : `Check whether ${app.universityName} requires the CSS Profile and its financial aid deadlines`,
        details: null,
        link: app.npcUrl ?? "https://cssprofile.collegeboard.org/",
        kind: "system",
        ...due(app.deadline, 30, today),
      });
    }

    put({
      key: `app:${app.id}:mentor_check`,
      applicationId: app.id,
      requirementId: null,
      title: locale === "pl" ? `Końcowe sprawdzenie z Martą · ${label(app)}` : `Final check with Marta · ${label(app)}`,
      details: null,
      link: null,
      kind: "mentor_check",
      ...due(app.deadline, MENTOR_CHECK_DAYS, today),
    });
  }

  // Planned tests: one registration task, timed off the earliest deadline.
  if (sorted.length > 0) {
    const earliest = sorted[0].deadline;
    for (const t of tests) {
      if (t.status !== "planned") continue;
      const type = t.type.toUpperCase();
      put({
        key: `test:${type.toLowerCase()}`,
        applicationId: null,
        requirementId: null,
        title: locale === "pl" ? `Sprawdź terminy i zapisz się na ${type}` : `Check dates and register for ${type}`,
        details: locale === "pl"
          ? "Wynik musi dotrzeć przed terminem pierwszej aplikacji."
          : "Your score must arrive before your first deadline.",
        link: TEST_LINKS[type] ?? null,
        kind: "test",
        ...due(earliest, TEST_DAYS_BEFORE, today),
      });
    }
  }

  return [...drafts.values()].sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.key.localeCompare(b.key));
}

export type ExistingTask = { id: string; key: string; status: string; due_date: ISODate; kind: string };

/**
 * What to write so the stored plan matches the drafts. Finished tasks keep
 * their status; custom tasks are never touched; generated tasks whose source
 * disappeared are deleted unless already done.
 */
export function diffPlan(existing: ExistingTask[], drafts: TaskDraft[]) {
  const byKey = new Map(existing.map((t) => [t.key, t]));
  const wanted = new Set(drafts.map((d) => d.key));
  const upserts = drafts;
  const deletes = existing
    .filter((t) => t.kind !== "custom" && !wanted.has(t.key) && t.status === "todo")
    .map((t) => t.id);
  const moved = drafts.filter((d) => {
    const prev = byKey.get(d.key);
    return prev && prev.status === "todo" && prev.due_date !== d.dueDate;
  });
  return { upserts, deletes, moved };
}
