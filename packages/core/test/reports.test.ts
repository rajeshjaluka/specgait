// ST-001-006 Trace and report coverage
import { describe, expect, it } from "vitest";
import { approve, approvedChain, emptyRepo, RJ } from "./support/helpers.ts";

async function covered() {
  const repo = await emptyRepo();
  const chain = await approvedChain(repo);
  const test = await repo.create({
    type: "eval",
    title: "T",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: chain.assertion }],
    actor: RJ,
  });
  await repo.link(test.id, "verifies", chain.assertion, RJ);
  await repo.submit(test.id, RJ);
  await approve(repo, test.id, RJ.name, "developer");
  return { repo, ...chain, test: test.id };
}

describe("ST-001-006 Trace and report coverage", () => {
  it("BA-001-006-001 returns every upstream chain to the roots with the link type on each step", async () => {
    const g = await covered();
    const up = await g.repo.trace(g.test, "up");
    expect(up.chains).toContainEqual([
      { id: g.test, link: null },
      { id: g.assertion, link: "derives_from" },
      { id: g.story, link: "derives_from" },
      { id: g.epic, link: "derives_from" },
    ]);
    expect(up.chains).toContainEqual([
      { id: g.test, link: null },
      { id: g.assertion, link: "verifies" },
      { id: g.story, link: "derives_from" },
      { id: g.epic, link: "derives_from" },
    ]);
  });

  it("BA-001-006-002 returns every direct and indirect dependent downstream", async () => {
    const g = await covered();
    const down = await g.repo.trace(g.epic, "down");
    expect(new Set(down.chains.flat().map((s) => s.id))).toEqual(new Set([g.epic, g.story, g.assertion, g.test]));
  });

  it("BA-001-006-003 reports verifying tests and implementing increments per assertion, with gaps and not-implemented marked", async () => {
    const g = await covered();
    const report = await g.repo.coverage([g.epic]);
    expect(report.epics[0]?.assertions).toEqual([
      { id: g.assertion, verifiedBy: [g.test], implementedBy: [], gap: false, notImplemented: true },
    ]);
    const second = await g.repo.create({
      type: "assertion",
      title: "Untested",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: g.story }],
      actor: RJ,
    });
    const again = await g.repo.coverage([g.epic]);
    expect(again.epics[0]?.assertions.find((a) => a.id === second.id)?.gap).toBe(true);
  });

  it("BA-001-006-004 is ready only with no stale, unapproved or unverified items; parked items are listed apart", async () => {
    const g = await covered();
    expect((await g.repo.readiness([g.epic])).ready).toBe(true);
    const idea = await g.repo.create({
      type: "assertion",
      title: "Later",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: g.story }],
      actor: RJ,
    });
    await g.repo.decide(idea.id, { outcome: "park", role: "business-user", reason: "Later", actor: RJ });
    const parked = await g.repo.readiness([g.epic]);
    expect(parked.parked).toEqual([idea.id]);
    expect(parked.notApproved).not.toContain(idea.id);
    expect(parked.unverified).not.toContain(idea.id);
    expect(parked.ready).toBe(true);
    const draft = await g.repo.create({
      type: "assertion",
      title: "New",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: g.story }],
      actor: RJ,
    });
    const notReady = await g.repo.readiness([g.epic]);
    expect(notReady.ready).toBe(false);
    expect(notReady.notApproved).toContain(draft.id);
    expect(notReady.unverified).toContain(draft.id);
  });
});
