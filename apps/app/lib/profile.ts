import { redirect } from "next/navigation";
import { requireUser } from "./supabase/server";

export type Profile = {
  id: string;
  role: "student" | "parent" | "admin";
  locale: "pl" | "en";
  year_of_school: number | null;
  curriculum: string | null;
  target_countries: string[];
  other_countries: string | null;
  intended_major: string | null;
  predicted_grades: { text?: string } | null;
  tests: { text?: string }[];
  budget_per_year_eur: number | null;
  is_minor: boolean;
  parent_email: string | null;
  calendar_token: string;
  onboarded_at: string | null;
};

/** Signed-in user with a finished onboarding, or a redirect. */
export async function requireProfile() {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!data?.onboarded_at) redirect("/onboarding");
  return { supabase, user, profile: data as Profile };
}
