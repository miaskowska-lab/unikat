"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";

export async function rotateCalendar() {
  const { supabase } = await requireUser();
  await supabase.rpc("rotate_calendar_token");
  revalidatePath("/settings");
  revalidatePath("/plan");
}
