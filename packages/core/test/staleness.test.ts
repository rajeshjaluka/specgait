// ST-001-005 Mark downstream artifacts stale
import { describe, expect, it } from "vitest";
import { approve, approvedChain, emptyRepo, RJ, saveContent, statusOf } from "./support/helpers.ts";

async function graph() {
  const repo = await emptyRepo();
  const chain = await approvedChain(repo);
  const evalArtifact = await repo.create({
    type: "eval",
    title: "Test",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: chain.assertion }],
    actor: RJ,
  });
  await repo.link(evalArtifact.id, "verifies", chain.assertion, RJ);
  await repo.submit(evalArtifact.id, RJ);
  await approve(repo, evalArtifact.id, RJ.name, "developer");
  return { repo, ...chain, test: evalArtifact.id };
}

async function approveNewVersion(repo: Awaited<ReturnType<typeof graph>>["repo"], id: string, role: string) {
  await saveContent(repo, id, "Changed");
  await repo.submit(id, RJ);
  return approve(repo, id, RJ.name, role);
}

describe("ST-001-005 Mark downstream artifacts stale", () => {
  it("BA-001-005-001 marks a direct dependent stale and names the cause", async () => {
    const g = await graph();
    const result = await approveNewVersion(g.repo, g.assertion, "business-user");
    expect(result.markedStale.map((a) => a.id)).toEqual([g.test]);
    expect(await statusOf(g.repo, g.test)).toBe("stale");
    const mark = (await g.repo.history(g.test)).find((e) => e.action === "marked_stale");
    expect(mark).toMatchObject({ cause: g.assertion, version: 1 });
  });

  it("BA-001-005-002 marks transitive dependents stale with the path", async () => {
    const g = await graph();
    await approveNewVersion(g.repo, g.story, "business-user");
    expect(await statusOf(g.repo, g.assertion)).toBe("stale");
    expect(await statusOf(g.repo, g.test)).toBe("stale");
    const mark = (await g.repo.history(g.test)).find((e) => e.action === "marked_stale");
    expect(mark?.path).toEqual([g.story, g.assertion, g.test]);
  });

  it("BA-001-005-003 saving or changing a draft marks nothing stale", async () => {
    const g = await graph();
    await saveContent(g.repo, g.assertion, "Draft change");
    await saveContent(g.repo, g.assertion, "Another draft change");
    expect(await statusOf(g.repo, g.test)).toBe("approved");
  });

  it("BA-001-005-004 confirming a stale version as unaffected returns it to approved with no new content", async () => {
    const g = await graph();
    await approveNewVersion(g.repo, g.assertion, "business-user");
    const result = await g.repo.confirm(g.test, "developer", RJ);
    expect(result.artifact).toMatchObject({ id: g.test, version: 1, status: "approved" });
    expect((await g.repo.history(g.test)).at(-1)).toMatchObject({ action: "confirmed", role: "developer" });
  });

  it("BA-001-005-005 updating a stale artifact creates a draft; the stale version stays stale until the new one is approved", async () => {
    const g = await graph();
    await approveNewVersion(g.repo, g.assertion, "business-user");
    const saved = await saveContent(g.repo, g.test, "Updated test");
    expect(saved).toMatchObject({ version: 2, status: "draft" });
    expect(await statusOf(g.repo, g.test, 1)).toBe("stale");
    await g.repo.submit(g.test, RJ);
    await approve(g.repo, g.test, RJ.name, "developer");
    expect(await statusOf(g.repo, g.test, 1)).toBe("superseded");
  });

  it("BA-001-005-006 previews impact without changing anything", async () => {
    const g = await graph();
    const historyBefore = await g.repo.history(g.test);
    const preview = await g.repo.impact(g.story);
    expect(preview.map((m) => m.id).sort()).toEqual([g.assertion, g.test].sort());
    expect(await statusOf(g.repo, g.test)).toBe("approved");
    expect(await g.repo.history(g.test)).toEqual(historyBefore);
  });

  it("BA-001-005-007 does not spread staleness through supersedes or caused-by links", async () => {
    const g = await graph();
    const question = await g.repo.create({
      type: "open-question",
      title: "Q",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: g.epic }],
      actor: RJ,
    });
    await g.repo.link(question.id, "caused_by", g.story, RJ);
    await g.repo.submit(question.id, RJ);
    await approve(g.repo, question.id, RJ.name, "business-user");
    const impact = await g.repo.impact(g.story);
    expect(impact.map((m) => m.id)).not.toContain(question.id);
    // The question derives from the epic, not the story, so only caused_by connects it to the story.
    const oldAdr = await g.repo.create({
      type: "adr",
      title: "Old",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: g.assertion }],
      actor: RJ,
    });
    const newAdr = await g.repo.create({
      type: "adr",
      title: "New",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: g.assertion }],
      actor: RJ,
    });
    await g.repo.link(newAdr.id, "supersedes", oldAdr.id, RJ);
    for (const id of [oldAdr.id, newAdr.id]) {
      await g.repo.submit(id, RJ);
      await approve(g.repo, id, RJ.name, "developer");
    }
    expect((await g.repo.impact(oldAdr.id)).map((m) => m.id)).not.toContain(newAdr.id);
  });
});
