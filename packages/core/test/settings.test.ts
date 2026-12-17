// ST-003-002 Set the team's grouping default (ADR-005). Active since its build pull request (DS-010), except the two
// planning tests, which need increment planning and stay pending until ST-003-004.
import { describe, expect, it } from "vitest";
import { setSettings, sprintFor, storyWith } from "./support/ep003.ts";
import { gitRepo } from "./support/git-repo.ts";
import { RJ, refused } from "./support/helpers.ts";
import { pending } from "./support/pending.ts";

describe("ST-003-002 Set the team's grouping default", () => {
  pending("BA-003-002-001 with no grouping set, each planned increment implements exactly one story", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    const a = await storyWith(repo, epic, "A");
    const b = await storyWith(repo, epic, "B");
    expect((await repo.settings()).default).toBe("story");
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    expect(plan.increments.map((i) => i.items)).toEqual([[a.story], [b.story]]);
  });

  pending("BA-003-002-002 a grouping default of epic is used by later planning", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    await storyWith(repo, epic, "A");
    await storyWith(repo, epic, "B");
    await setSettings(repo, { default: "epic" });
    expect((await repo.settings()).default).toBe("epic");
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    expect(plan.increments.map((i) => i.items)).toEqual([[epic]]);
  });

  it("BA-003-002-003 sets the budget and exclusions, and refuses a budget that is not a whole number above zero", async () => {
    const repo = await gitRepo().open();
    await setSettings(repo, { max_changed_lines: 250, exclude: ["docs/**"] });
    expect(await repo.settings()).toMatchObject({ maxChangedLines: 250, exclude: ["docs/**"] });
    for (const bad of [0, -5, 12.5]) {
      await refused(setSettings(repo, { max_changed_lines: bad }), "invalid_setting");
    }
  });

  it("BA-003-002-004 a settings change is a new WF-001 version with history, in force only after the tech-lead gate", async () => {
    const repo = await gitRepo().open();
    const before = await repo.settings();
    const { draftPath } = await repo.edit("WF-001", RJ);
    expect(draftPath).toMatch(/wf-001/);
    await setSettings(repo, { default: "assertion" });
    const after = await repo.settings();
    expect(after.workflow.version).toBe(before.workflow.version + 1);
    expect(after.default).toBe("assertion");
    const actions = (await repo.history("WF-001")).map((e) => e.action);
    expect(actions).toEqual(expect.arrayContaining(["saved", "submitted", "approved"]));
  });

  it("EV-038 a grouping default of sprint is refused naming story, epic, assertion and custom", async () => {
    const repo = await gitRepo().open();
    const error = await refused(setSettings(repo, { default: "sprint" }), "invalid_setting");
    expect(error.fields[0]?.allowed).toEqual(["story", "epic", "assertion", "custom"]);
  });

  it("T-14 a settings change has no effect until the tech-lead group approves it", async () => {
    const repo = await gitRepo().open();
    const { draftPath } = await repo.edit("WF-001", RJ);
    expect(draftPath).toBeTruthy();
    await repo.save("WF-001", RJ);
    await repo.submit("WF-001", RJ);
    expect((await repo.settings()).maxChangedLines).toBe(400);
  });
});
