// Which reminder emails to send today. Windows are 14, 7, 3 and 1 days
// before a task is due. If the job missed a day, the student still gets the
// nearest window instead of nothing, and never the same window twice.

import { daysBetween, type ISODate } from "../dates";

export const WINDOWS = [14, 7, 3, 1] as const;

export type ReminderTask = {
  id: string;
  user_id: string;
  title: string;
  due_date: ISODate;
  status: string;
  reminded_at: number[];
};

export type ReminderItem = { taskId: string; title: string; dueDate: ISODate; daysLeft: number; windows: number[] };

/** Windows to record as sent for this task today, or null if no email is due. */
export function windowsDue(task: ReminderTask, today: ISODate): number[] | null {
  if (task.status !== "todo") return null;
  const daysLeft = daysBetween(today, task.due_date);
  if (daysLeft < 1) return null;
  const crossed = WINDOWS.filter((w) => daysLeft <= w);
  if (crossed.length === 0) return null;
  const sent = new Set(task.reminded_at);
  // Only the smallest crossed window matters; larger ones are marked as done
  // so a task added 5 days out does not also get a "14 days" email later.
  const nearest = Math.min(...crossed);
  if (sent.has(nearest)) return null;
  return crossed.filter((w) => !sent.has(w));
}

/** One email per student per day, grouping all their tasks. */
export function groupReminders(tasks: ReminderTask[], today: ISODate): Map<string, ReminderItem[]> {
  const byUser = new Map<string, ReminderItem[]>();
  for (const t of tasks) {
    const windows = windowsDue(t, today);
    if (!windows) continue;
    const item = { taskId: t.id, title: t.title, dueDate: t.due_date, daysLeft: daysBetween(today, t.due_date), windows };
    byUser.set(t.user_id, [...(byUser.get(t.user_id) ?? []), item]);
  }
  for (const items of byUser.values()) items.sort((a, b) => a.daysLeft - b.daysLeft);
  return byUser;
}
