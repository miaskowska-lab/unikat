import { describe, expect, it } from "vitest";
import { buildPlan, diffPlan, type PlanApplication } from "./engine";

// Obviously sample data, not real universities.
const usApp: PlanApplication = {
  id: "app-us",
  deadline: "2027-01-05",
  roundType: "RD",
  programmeName: "Example BA",
  universityName: "Example University A",
  system: "common_app",
  aidPolicy: "need_blind_full_need",
  npcUrl: "https://example.com/npc",
  requirements: [
    { id: "r1", type: "essay", title: "Supplemental essay", mandatory: true, days_before_deadline: 21, source_url: "https://example.com/r1" },
    { id: "r2", type: "interview", title: "Alumni interview", mandatory: false, days_before_deadline: 10, source_url: "https://example.com/r2" },
  ],
};
const us2: PlanApplication = { ...usApp, id: "app-us2", deadline: "2026-11-15", roundType: "EA", universityName: "Example University C", aidPolicy: "merit_only", requirements: [] };
const nlApp: PlanApplication = {
  id: "app-nl", deadline: "2027-01-15", roundType: "NL_NUMERUS_FIXUS", programmeName: "Example BSc",
  universityName: "Example University B", system: "studielink", requirements: [],
};

describe("buildPlan", () => {
  const today = "2026-11-02";

  it("is deterministic", () => {
    expect(buildPlan([usApp, nlApp], [], today, "en")).toEqual(buildPlan([nlApp, usApp], [], today, "en"));
  });

  it("dates requirements from the deadline", () => {
    const plan = buildPlan([usApp], [], today, "en");
    expect(plan.find((t) => t.key === "app:app-us:req:r1")?.dueDate).toBe("2026-12-15");
    expect(plan.find((t) => t.key === "app:app-us:req:r2")?.details).toBe("Optional.");
  });

  it("always adds the final check with Marta 7 days before", () => {
    const plan = buildPlan([usApp, nlApp], [], today, "en");
    expect(plan.filter((t) => t.kind === "mentor_check").map((t) => t.dueDate)).toEqual(["2026-12-29", "2027-01-08"]);
  });

  it("creates one Common App account task for two US applications, on the earliest date", () => {
    const plan = buildPlan([usApp, us2], [], today, "en");
    const accounts = plan.filter((t) => t.key === "sys:common_app:account");
    expect(accounts).toHaveLength(1);
    expect(accounts[0].applicationId).toBeNull();
  });

  it("moves overdue tasks to today and marks them late, never past the deadline", () => {
    const plan = buildPlan([us2], [], today, "en");
    const account = plan.find((t) => t.key === "sys:common_app:account")!;
    expect(account).toMatchObject({ dueDate: today, late: true });
    const late = buildPlan([us2], [], "2026-11-20", "en");
    expect(late.every((t) => t.dueDate <= us2.deadline)).toBe(true);
  });

  it("adds a CSS Profile check only for full-need aid policies", () => {
    expect(buildPlan([usApp], [], today, "en").some((t) => t.key === "aid:app-us:css_check")).toBe(true);
    expect(buildPlan([us2], [], today, "en").some((t) => t.key.startsWith("aid:"))).toBe(false);
  });

  it("adds registration tasks only for planned tests", () => {
    const plan = buildPlan([usApp], [{ type: "sat", status: "planned" }, { type: "IELTS", status: "taken" }], today, "en");
    expect(plan.filter((t) => t.kind === "test").map((t) => t.key)).toEqual(["test:sat"]);
    expect(buildPlan([], [{ type: "SAT", status: "planned" }], today, "en")).toEqual([]);
  });

  it("writes Polish titles", () => {
    expect(buildPlan([nlApp], [], today, "pl").find((t) => t.key === "sys:studielink:account")?.title).toBe("Załóż konto w Studielink");
  });
});

describe("diffPlan", () => {
  it("keeps finished and custom tasks, deletes orphaned todo tasks, reports moved dates", () => {
    const drafts = buildPlan([{ ...usApp, deadline: "2027-01-10" }], [], "2026-11-02", "en");
    const existing = [
      { id: "1", key: "app:app-us:req:r1", status: "todo", due_date: "2026-12-15", kind: "requirement" },
      { id: "2", key: "app:app-us:mentor_check", status: "done", due_date: "2026-12-29", kind: "mentor_check" },
      { id: "3", key: "app:gone:req:x", status: "todo", due_date: "2026-12-01", kind: "requirement" },
      { id: "4", key: "app:gone:req:y", status: "done", due_date: "2026-12-01", kind: "requirement" },
      { id: "5", key: "custom:abc", status: "todo", due_date: "2026-12-01", kind: "custom" },
    ];
    const { deletes, moved } = diffPlan(existing, drafts);
    expect(deletes).toEqual(["3"]);
    expect(moved.map((m) => m.key)).toEqual(["app:app-us:req:r1"]);
  });
});
