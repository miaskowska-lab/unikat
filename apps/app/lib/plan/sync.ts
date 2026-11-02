// Loads a student's applications, runs the deadline engine and writes the
// result. Works with the user's own client (RLS) or the admin client (a
// deadline changed for many students).

import type { SupabaseClient } from "@supabase/supabase-js";
import { todayIn } from "../dates";
import { buildPlan, diffPlan, type PlanApplication, type PlannedTest } from "./engine";
import type { ApplicationSystem } from "./systemTasks";

type Row = {
  id: string;
  admission_rounds: {
    type: string;
    deadline: string;
    programmes: {
      name: string;
      application_system: ApplicationSystem;
      universities: { name: string; aid_policy_international: string | null; npc_url: string | null };
    };
    requirements: PlanApplication["requirements"];
  };
};

export async function syncPlan(supabase: SupabaseClient, userId: string) {
  const [{ data: profile }, { data: apps, error }] = await Promise.all([
    supabase.from("profiles").select("locale, tests").eq("id", userId).single(),
    supabase
      .from("applications")
      .select(
        "id, admission_rounds(type, deadline, programmes(name, application_system, universities(name, aid_policy_international, npc_url)), requirements(id, type, title, details, mandatory, days_before_deadline, source_url))",
      )
      .eq("user_id", userId)
      .neq("status", "withdrawn"),
  ]);
  if (error) throw error;

  const planApps: PlanApplication[] = ((apps ?? []) as unknown as Row[]).map((a) => ({
    id: a.id,
    deadline: a.admission_rounds.deadline,
    roundType: a.admission_rounds.type,
    programmeName: a.admission_rounds.programmes.name,
    universityName: a.admission_rounds.programmes.universities.name,
    system: a.admission_rounds.programmes.application_system,
    aidPolicy: a.admission_rounds.programmes.universities.aid_policy_international,
    npcUrl: a.admission_rounds.programmes.universities.npc_url,
    requirements: a.admission_rounds.requirements ?? [],
  }));

  const locale = profile?.locale === "en" ? "en" : "pl";
  const tests = (Array.isArray(profile?.tests) ? profile.tests : []) as PlannedTest[];
  const drafts = buildPlan(planApps, tests, todayIn(), locale);

  const { data: existing } = await supabase.from("tasks").select("id, key, status, due_date, kind").eq("user_id", userId);
  const { deletes, moved } = diffPlan(existing ?? [], drafts);
  const movedKeys = new Set(moved.map((m) => m.key));

  if (drafts.length > 0) {
    const { error: upsertError } = await supabase.from("tasks").upsert(
      drafts.map((d) => ({
        user_id: userId,
        key: d.key,
        application_id: d.applicationId,
        requirement_id: d.requirementId,
        title: d.title,
        details: d.details,
        link: d.link,
        kind: d.kind,
        due_date: d.dueDate,
        // A moved date gets its reminders again.
        ...(movedKeys.has(d.key) ? { reminded_at: [] } : {}),
      })),
      { onConflict: "user_id,key" },
    );
    if (upsertError) throw upsertError;
  }
  if (deletes.length > 0) {
    await supabase.from("tasks").delete().in("id", deletes);
  }
  return { tasks: drafts.length, moved: moved.length };
}
