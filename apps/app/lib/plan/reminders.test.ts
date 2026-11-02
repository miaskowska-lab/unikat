import { describe, expect, it } from "vitest";
import { groupReminders, windowsDue, type ReminderTask } from "./reminders";

const task = (due: string, reminded: number[] = [], extra: Partial<ReminderTask> = {}): ReminderTask => ({
  id: due, user_id: "u1", title: "T", due_date: due, status: "todo", reminded_at: reminded, ...extra,
});
const today = "2026-11-02";

describe("windowsDue", () => {
  it("fires on 14, 7, 3 and 1 days", () => {
    expect(windowsDue(task("2026-11-16"), today)).toEqual([14]);
    expect(windowsDue(task("2026-11-09", [14]), today)).toEqual([7]);
    expect(windowsDue(task("2026-11-05", [14, 7]), today)).toEqual([3]);
    expect(windowsDue(task("2026-11-03", [14, 7, 3]), today)).toEqual([1]);
  });
  it("does not fire between windows or twice", () => {
    expect(windowsDue(task("2026-11-20"), today)).toBeNull();
    expect(windowsDue(task("2026-11-12", [14]), today)).toBeNull();
    expect(windowsDue(task("2026-11-09", [14, 7]), today)).toBeNull();
  });
  it("catches up after a missed day without sending stale windows later", () => {
    expect(windowsDue(task("2026-11-07"), today)).toEqual([14, 7]);
  });
  it("skips done tasks and past due dates", () => {
    expect(windowsDue(task("2026-11-03", [], { status: "done" }), today)).toBeNull();
    expect(windowsDue(task("2026-11-02"), today)).toBeNull();
  });
});

describe("groupReminders", () => {
  it("groups one email per student, soonest first", () => {
    const groups = groupReminders([task("2026-11-16"), task("2026-11-03"), task("2026-11-09", [], { user_id: "u2" })], today);
    expect(groups.get("u1")?.map((i) => i.daysLeft)).toEqual([1, 14]);
    expect(groups.get("u2")).toHaveLength(1);
  });
});
