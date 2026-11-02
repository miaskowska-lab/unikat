"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { syncPlan } from "@/lib/plan/sync";

export async function addApplication(roundId: string) {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  // RLS only accepts published rounds.
  const { error } = await supabase.from("applications").insert({ user_id: user.id, round_id: roundId });
  if (error && error.code !== "23505") throw new Error("Could not add the application");
  await syncPlan(supabase, user.id);
  revalidatePath("/plan");
  revalidatePath("/universities", "layout");
}

export async function removeApplication(applicationId: string) {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  await supabase.from("applications").delete().eq("id", applicationId).eq("user_id", user.id);
  await syncPlan(supabase, user.id);
  revalidatePath("/plan");
}

export async function setTaskStatus(taskId: string, status: "todo" | "done") {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  await supabase.from("tasks").update({ status }).eq("id", taskId).eq("user_id", user.id);
  revalidatePath("/plan");
}
