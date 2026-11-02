import { formatDate, todayIn, addDays } from "@/lib/dates";
import { isCron, sendEmail } from "@/lib/email";
import { groupReminders, type ReminderTask } from "@/lib/plan/reminders";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 300;

// Daily: one email per student listing tasks due in 14, 7, 3 or 1 days.
export async function GET(request: Request) {
  if (!isCron(request)) return new Response("Unauthorized", { status: 401 });
  const db = createAdminClient();
  const today = todayIn();

  const { data: tasks, error } = await db.from("tasks")
    .select("id, user_id, title, due_date, status, reminded_at")
    .eq("status", "todo").gt("due_date", today).lte("due_date", addDays(today, 14));
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const groups = groupReminders((tasks ?? []) as ReminderTask[], today);
  const app = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.unikatedu.com";
  let sent = 0;

  for (const [userId, items] of groups) {
    const [{ data: user }, { data: profile }] = await Promise.all([
      db.auth.admin.getUserById(userId),
      db.from("profiles").select("locale").eq("id", userId).single(),
    ]);
    const email = user?.user?.email;
    if (!email) continue;
    const pl = profile?.locale !== "en";
    const lines = items.map((i) => `- ${i.title}: ${formatDate(i.dueDate, pl ? "pl" : "en")} (${i.daysLeft} ${pl ? (i.daysLeft === 1 ? "dzień" : "dni") : i.daysLeft === 1 ? "day" : "days"})`);
    const text = pl
      ? `Cześć,\n\nzbliżają się terminy w Twoim planie:\n\n${lines.join("\n")}\n\nCały plan: ${app}/plan\n\nUnikat`
      : `Hi,\n\nthese dates in your plan are coming up:\n\n${lines.join("\n")}\n\nYour plan: ${app}/plan\n\nUnikat`;
    const subject = pl ? `Unikat: ${items.length} ${items.length === 1 ? "termin" : "terminy"} w Twoim planie` : `Unikat: ${items.length} upcoming in your plan`;
    if (!(await sendEmail(email, subject, text))) continue;
    sent++;
    for (const i of items) {
      const prev = (tasks ?? []).find((t) => t.id === i.taskId)?.reminded_at ?? [];
      await db.from("tasks").update({ reminded_at: [...new Set([...prev, ...i.windows])] }).eq("id", i.taskId);
    }
  }
  return Response.json({ today, students: groups.size, sent });
}
