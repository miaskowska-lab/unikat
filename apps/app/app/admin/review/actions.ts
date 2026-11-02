"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { todayIn } from "@/lib/dates";
import { requireUser } from "@/lib/supabase/server";

async function admin() {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  // RLS enforces this too; checked here for a clear error.
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (data?.role !== "admin") throw new Error("Admins only");
  return supabase;
}

/** Marta checked the quotes: publish the university and everything under it, verified today. */
export async function approveUniversity(universityId: string) {
  const db = await admin();
  const verified_at = todayIn();
  const { data: progs } = await db.from("programmes").select("id").eq("university_id", universityId);
  const progIds = (progs ?? []).map((p) => p.id);
  await db.from("universities").update({ published: true, verified_at }).eq("id", universityId).not("source_url", "is", null);
  if (progIds.length) {
    await db.from("programmes").update({ published: true, verified_at }).in("id", progIds).not("source_url", "is", null);
    const { data: rounds } = await db.from("admission_rounds").select("id").in("programme_id", progIds);
    const roundIds = (rounds ?? []).map((r) => r.id);
    await db.from("admission_rounds").update({ published: true, verified_at }).in("id", roundIds).not("source_url", "is", null);
    if (roundIds.length) await db.from("requirements").update({ verified_at }).in("round_id", roundIds);
  }
  revalidatePath("/admin/review");
}

export async function deleteRow(table: "universities" | "programmes" | "admission_rounds" | "requirements", id: string) {
  const db = await admin();
  await db.from(table).delete().eq("id", id);
  revalidatePath("/admin/review");
}

export async function markSourceReviewed(url: string) {
  const db = await admin();
  await db.from("source_checks").update({ needs_review: false, added_facts: [], removed_facts: [], missing_quotes: [] }).eq("url", url);
  revalidatePath("/admin/review");
}
