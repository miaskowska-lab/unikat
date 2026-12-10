"use server";

import { redirect } from "next/navigation";
import { matchUniversities, type CatalogueUniversity, type MatchAnswers } from "@/lib/ai/match";
import { getLocale } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";

const DAILY_LIMIT = 5;
const PRIORITIES = new Set(["low_cost", "scholarships", "prestige", "big_city", "practical", "small_classes"]);
const text = (form: FormData, key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);

export async function runMatch(_: unknown, form: FormData): Promise<{ error: "setup" | "limit" | "missing" | "failed" } | undefined> {
  if (!process.env.ANTHROPIC_API_KEY) return { error: "setup" };
  const { supabase, user, profile } = await requireProfile();

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await supabase.from("match_runs").select("id", { count: "exact", head: true }).gte("created_at", since);
  if ((count ?? 0) >= DAILY_LIMIT) return { error: "limit" };

  const answers: MatchAnswers = {
    locale: await getLocale(),
    curriculum: profile.curriculum,
    yearOfSchool: profile.year_of_school,
    countries: profile.target_countries,
    otherCountries: profile.other_countries,
    budgetEur: profile.budget_per_year_eur,
    major: text(form, "major", 120),
    grades: text(form, "grades", 600),
    tests: text(form, "tests", 300),
    priorities: form.getAll("priorities").map(String).filter((p) => PRIORITIES.has(p)),
    about: text(form, "about", 1000),
  };
  if (!answers.major || !answers.grades) return { error: "missing" };

  // Saved so the form is prefilled next time.
  await supabase.from("profiles").update({
    intended_major: answers.major,
    predicted_grades: { text: answers.grades },
    tests: answers.tests ? [{ text: answers.tests }] : [],
  }).eq("id", user.id);

  const { data: catalogue } = await supabase.from("universities")
    .select("id, name, country, city, cost_of_attendance, currency, cost_year, aid_policy_international, programmes(name, english_requirement, published, admission_rounds(type, deadline, published))")
    .eq("published", true).order("name");
  const unis = (catalogue ?? []).map((u) => ({
    ...u,
    programmes: u.programmes.filter((p) => p.published).map((p) => ({
      ...p, admission_rounds: p.admission_rounds.filter((r) => r.published),
    })),
  })) as CatalogueUniversity[];

  let result;
  try {
    result = await matchUniversities(unis, answers);
  } catch (e) {
    console.error("match", e);
    return { error: "failed" };
  }
  const { data: run, error } = await supabase.from("match_runs").insert({ user_id: user.id, answers, result }).select("id").single();
  if (error) return { error: "failed" };
  redirect(`/match?run=${run.id}`);
}
