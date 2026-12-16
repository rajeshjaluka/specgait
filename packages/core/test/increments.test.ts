// ST-003-003 Group chosen items into one increment; ST-003-004 Plan a sprint's increments (ADR-007).
// Pending until their build pull requests (DS-010).
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect } from "vitest";
import { sprintFor, storyWith } from "./support/ep003.ts";
import { gitRepo, lines } from "./support/git-repo.ts";
import { approve, RJ, refused } from "./support/helpers.ts";
import { pending } from "./support/pending.ts";

async function draftStory(repo: Awaited<ReturnType<ReturnType<typeof gitRepo>["open"]>>, epic: string) {
  return repo.create({
    type: "story",
    title: "Draft story",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: epic }],
    actor: RJ,
  });
}

describe("ST-003-003 Group chosen items into one increment", () => {
  pending("BA-003-003-001 an increment implements exactly the chosen approved items", async () => {
    const g = gitRepo();
    g.branch("work");
    const repo = await g.open();
    const { epic } = await sprintFor(repo);
    const a = await storyWith(repo, epic, "A");
    const b = await storyWith(repo, epic, "B");
    await storyWith(repo, epic, "C");
    const inc = await repo.createIncrement({ implements: [a.story, b.story], actor: RJ });
    expect(inc.implements.sort()).toEqual([a.story, b.story].sort());
    expect(inc.branch).toBe("work");
    const links = (await repo.show(inc.increment.id)).parents.filter((l) => l.type === "implements");
    expect(links.map((l) => l.id).sort()).toEqual([a.story, b.story].sort());
  });

  pending(
    "BA-003-003-002 refuses items that are draft, proposed, parked, stale or superseded, naming each",
    async () => {
      const repo = await gitRepo().open();
      const { epic } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      const draft = await draftStory(repo, epic);
      const error = await refused(
        repo.createIncrement({ implements: [a.story, draft.id], actor: RJ }),
        "item_not_ready",
      );
      expect(error.fields).toContainEqual(expect.objectContaining({ path: draft.id, rule: "draft" }));
    },
  );

  pending("BA-003-003-003 an epic expands to its stories not yet implemented by a merged increment", async () => {
    const repo = await gitRepo().open();
    const { epic } = await sprintFor(repo);
    const a = await storyWith(repo, epic, "A");
    const b = await storyWith(repo, epic, "B");
    const inc = await repo.createIncrement({ implements: [epic], actor: RJ });
    expect(inc.implements.sort()).toEqual([a.story, b.story].sort());
  });

  pending(
    "BA-003-003-004 a second increment for an item in an open increment joins its stack as the next part",
    async () => {
      const repo = await gitRepo().open();
      const { epic } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      const first = await repo.createIncrement({ implements: [a.story], actor: RJ });
      const second = await repo.createIncrement({ implements: [a.story], actor: RJ });
      expect(second).toMatchObject({ follows: first.increment.id, part: 2, of: 2 });
      const third = await repo.createIncrement({ implements: [a.story], actor: RJ });
      expect(third.follows).toBe(second.increment.id);
    },
  );

  pending(
    "EV-039 an increment with approved ST-A and draft ST-B is refused naming ST-B, and none is created",
    async () => {
      const repo = await gitRepo().open();
      const { epic } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      const b = await draftStory(repo, epic);
      await refused(repo.createIncrement({ implements: [a.story, b.id], actor: RJ }), "item_not_ready");
      await refused(repo.show("INC-001"), "not_found");
    },
  );
});

describe("ST-003-004 Plan a sprint's increments", () => {
  pending("BA-003-004-001 every item in scope is in exactly one proposed increment", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    const stories = [
      await storyWith(repo, epic, "A"),
      await storyWith(repo, epic, "B"),
      await storyWith(repo, epic, "C"),
    ];
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    const items = plan.increments.flatMap((i) => i.items);
    expect(items.sort()).toEqual(stories.map((s) => s.story).sort());
    expect(plan.saved).toBe(false);
  });

  pending("BA-003-004-002 orders dependent increments after the ones they need, and reports a cycle", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    const a = await storyWith(repo, epic, "A");
    const b = await storyWith(repo, epic, "B", 1, [a.assertions[0] ?? ""]);
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    expect(plan.increments.map((i) => i.items[0])).toEqual([a.story, b.story]);
  });

  pending("BA-003-004-003 an edited plan is checked again before it is saved as increment drafts", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    const a = await storyWith(repo, epic, "A");
    await storyWith(repo, epic, "B");
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    const text = readFileSync(plan.file, "utf8");
    writeFileSync(plan.file, `${text}\n- items: [${a.story}]\n`);
    const checked = await repo.planIncrements(sprint, "check", RJ);
    expect(checked.problems).toContainEqual({ rule: "item_twice", items: [a.story] });
    await refused(repo.planIncrements(sprint, "save", RJ), "plan_invalid");
    writeFileSync(plan.file, text);
    const saved = await repo.planIncrements(sprint, "save", RJ);
    expect(saved.saved).toBe(true);
    expect(saved.increments.flatMap((i) => i.created ?? [])).toHaveLength(2);
  });

  pending("BA-003-004-004 lists parked, stale or unapproved items separately and leaves them out", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    await storyWith(repo, epic, "A");
    const draft = await draftStory(repo, epic);
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    expect(plan.leftOut).toContainEqual({ id: draft.id, status: "draft" });
    expect(plan.increments.flatMap((i) => i.items)).not.toContain(draft.id);
  });

  pending(
    "BA-003-004-005 a split makes the open increment part 1 and a new increment part 2, changing no story or assertion",
    async () => {
      const repo = await gitRepo().open();
      const { epic } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      const inc = await repo.createIncrement({ implements: [a.story], actor: RJ });
      const storyBefore = await repo.show(a.story);
      const part2 = await repo.splitIncrement(inc.increment.id, RJ);
      expect(part2).toMatchObject({ follows: inc.increment.id, part: 2, of: 2 });
      expect((await repo.show(a.story)).version).toBe(storyBefore.version);
    },
  );

  pending(
    "BA-003-004-006 coverage counts a story implemented only after the last part of its stack merges",
    async () => {
      const repo = await gitRepo().open();
      const { epic } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      const part1 = await repo.createIncrement({ implements: [a.story], actor: RJ });
      const part2 = await repo.splitIncrement(part1.increment.id, RJ);
      for (const inc of [part1, part2]) await repo.submit(inc.increment.id, RJ);
      await approve(repo, part1.increment.id, RJ.name, "developer");
      let coverage = await repo.coverage([epic]);
      expect(coverage.epics[0]?.assertions.every((x) => x.notImplemented)).toBe(true);
      await approve(repo, part2.increment.id, RJ.name, "developer");
      coverage = await repo.coverage([epic]);
      expect(coverage.epics[0]?.assertions.every((x) => !x.notImplemented)).toBe(true);
    },
  );

  pending("EV-037 with no grouping set, ST-A and ST-B get one increment each", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    const a = await storyWith(repo, epic, "A");
    const b = await storyWith(repo, epic, "B");
    const plan = await repo.planIncrements(sprint, "propose", RJ);
    expect(plan.increments.map((i) => i.items)).toEqual([[a.story], [b.story]]);
  });

  pending("EV-040 the increment for ST-A comes before ST-B when ST-B's assertion derives from ST-A's", async () => {
    const repo = await gitRepo().open();
    const { epic, sprint } = await sprintFor(repo);
    const b0 = await storyWith(repo, epic, "B0", 0);
    const a = await storyWith(repo, epic, "A");
    const b = await storyWith(repo, epic, "B", 1, [a.assertions[0] ?? ""]);
    const order = (await repo.planIncrements(sprint, "propose", RJ)).increments.map((i) => i.items[0]);
    expect(order.indexOf(a.story)).toBeLessThan(order.indexOf(b.story));
    expect(order).toContain(b0.story);
  });

  pending(
    "EV-041 increments that need each other give no order and report the cycle INC-A -> INC-B -> INC-A",
    async () => {
      const repo = await gitRepo().open();
      const { epic, sprint } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      const b = await storyWith(repo, epic, "B");
      const plan = await repo.planIncrements(sprint, "propose", RJ);
      const text = readFileSync(plan.file, "utf8");
      writeFileSync(plan.file, `${text}\nbuild_order:\n  - [${a.story}, ${b.story}]\n  - [${b.story}, ${a.story}]\n`);
      const checked = await repo.planIncrements(sprint, "check", RJ);
      expect(checked.problems).toContainEqual({ rule: "cycle", items: [a.story, b.story, a.story] });
    },
  );

  pending(
    "EV-045 a split stack passes the size check part by part and delivers ST-A only when part 2 merges",
    async () => {
      const g = gitRepo();
      const repo = await g.open();
      const { epic } = await sprintFor(repo);
      const a = await storyWith(repo, epic, "A");
      g.branch("st-a-part-1");
      const part1 = await repo.createIncrement({ implements: [a.story], actor: RJ });
      g.commit({ "src/model.ts": lines(300) }, "Data model");
      expect(await repo.incrementSize(part1.increment.id)).toMatchObject({ changedLines: 300, over: false, part: 1 });
      g.branch("st-a-part-2", "st-a-part-1");
      const part2 = await repo.splitIncrement(part1.increment.id, RJ);
      g.commit({ "src/feature.ts": lines(250) }, "Feature");
      expect(await repo.incrementSize(part2.increment.id, "st-a-part-1")).toMatchObject({
        changedLines: 250,
        over: false,
        part: 2,
        of: 2,
      });
      const assertionsBefore = await Promise.all(a.assertions.map((id) => repo.show(id)));
      await repo.submit(part1.increment.id, RJ);
      await approve(repo, part1.increment.id, RJ.name, "developer");
      expect((await repo.coverage([epic])).epics[0]?.assertions.every((x) => x.notImplemented)).toBe(true);
      await repo.submit(part2.increment.id, RJ);
      await approve(repo, part2.increment.id, RJ.name, "developer");
      expect((await repo.coverage([epic])).epics[0]?.assertions.every((x) => !x.notImplemented)).toBe(true);
      const assertionsAfter = await Promise.all(a.assertions.map((id) => repo.show(id)));
      expect(assertionsAfter.map((x) => x.version)).toEqual(assertionsBefore.map((x) => x.version));
    },
  );
});
