"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";

const COUNTRIES = new Set(["US", "GB", "NL", "DK", "DE", "CA", "IT", "FR", "IE"]);

export async function saveOnboarding(_: unknown, form: FormData): Promise<{ error: string } | undefined> {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");

  const role = form.get("role") === "parent" ? "parent" : "student";
  const year = Number(form.get("year"));
  const curriculum = String(form.get("curriculum"));
  const countries = form.getAll("countries").map(String).filter((c) => COUNTRIES.has(c));
  const otherCountries = String(form.get("other_countries") ?? "").trim().slice(0, 200) || null;
  const budgetRaw = form.get("budget");
  const budget = budgetRaw === "unknown" ? null : Math.max(0, Math.min(200000, Number(budgetRaw) || 0));
  const isMinor = form.get("minor") === "on";
  const parentEmail = String(form.get("parent_email") ?? "").trim().toLowerCase() || null;
  const locale = (await cookies()).get("locale")?.value === "en" ? "en" : "pl";

  if (form.get("consent") !== "on") return { error: "consent" };
  if (isMinor && (!parentEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(parentEmail))) return { error: "parent_email" };

  // role is set once at sign-up; the database refuses to change it later.
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  const fields = {
    locale,
    year_of_school: year >= 1 && year <= 4 ? year : null,
    curriculum: ["ib", "matura", "other"].includes(curriculum) ? curriculum : null,
    target_countries: countries,
    other_countries: otherCountries,
    budget_per_year_eur: budget,
    is_minor: isMinor,
    parent_email: isMinor ? parentEmail : null,
    consent_given_at: new Date().toISOString(),
    onboarded_at: new Date().toISOString(),
  };
  const { error } = existing
    ? await supabase.from("profiles").update(fields).eq("id", user.id)
    : await supabase.from("profiles").insert({ id: user.id, role, ...fields });
  if (error) return { error: "save" };
  // First time: start with the matcher. Editing answers later: back to the plan.
  redirect(existing ? "/plan" : "/match");
}
