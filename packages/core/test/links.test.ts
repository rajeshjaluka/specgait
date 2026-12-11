// ST-001-002 Link artifacts with typed links
import { describe, expect, it } from "vitest";
import { approve, approvedChain, emptyRepo, RJ, refused } from "./support/helpers.ts";

describe("ST-001-002 Link artifacts with typed links", () => {
  it("BA-001-002-001 stores a link with source, target, type, actor and timestamp", async () => {
    const repo = await emptyRepo();
    const { story } = await approvedChain(repo);
    const nfr = await repo.create({ type: "nfr", title: "Fast", owner: RJ.name, actor: RJ });
    const epic = (await repo.show(story)).parents[0]?.id ?? "";
    await repo.link(nfr.id, "derives_from", epic, RJ);
    const linked = (await repo.history(nfr.id)).find((e) => e.action === "linked");
    expect(linked).toMatchObject({ link: "derives_from", target: epic, actor: RJ.name });
    expect(linked?.at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("BA-001-002-002 rejects a link between types the workflow definition does not allow, showing the allowed pairs", async () => {
    const repo = await emptyRepo();
    const { epic, assertion } = await approvedChain(repo);
    const error = await refused(repo.link(epic, "verifies", assertion, RJ), "link_not_allowed");
    expect(error.fields[0]?.allowed).toContain("eval -> assertion");
  });

  it("BA-001-002-003 rejects a derives-from link that would form a cycle and shows the cycle", async () => {
    const repo = await emptyRepo();
    const { story, assertion } = await approvedChain(repo);
    const design = await repo.create({ type: "design", title: "D1", owner: RJ.name, actor: RJ });
    const design2 = await repo.create({ type: "design", title: "D2", owner: RJ.name, actor: RJ });
    await repo.link(design.id, "derives_from", story, RJ);
    await repo.link(design2.id, "derives_from", design.id, RJ);
    const error = await refused(repo.link(design.id, "derives_from", design2.id, RJ), "cycle");
    expect(error.message).toContain(`${design.id} -> ${design2.id} -> ${design.id}`);
    void assertion;
  });

  it("BA-001-002-004 lists direct parents and children with their link types", async () => {
    const repo = await emptyRepo();
    const { epic, story, assertion } = await approvedChain(repo);
    const shown = await repo.show(story);
    expect(shown.parents).toEqual([{ type: "derives_from", id: epic }]);
    expect(shown.children).toEqual([{ type: "derives_from", id: assertion }]);
  });

  it("BA-001-002-005 refuses approval of a non-root artifact with no derives-from link: no parent link", async () => {
    const repo = await emptyRepo();
    const story = await repo.create({ type: "story", title: "Orphan", owner: RJ.name, actor: RJ });
    await repo.submit(story.id, RJ);
    const error = await refused(approve(repo, story.id, RJ.name, "business-user"), "no_parent");
    expect(error.message).toContain("no parent link");
  });

  it("BA-001-002-006 removes a link from traces and staleness, and keeps the removal in history", async () => {
    const repo = await emptyRepo();
    const { epic, story } = await approvedChain(repo);
    const nfr = await repo.create({
      type: "nfr",
      title: "N",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: epic }],
      actor: RJ,
    });
    await repo.submit(nfr.id, RJ);
    await approve(repo, nfr.id, RJ.name, "business-user");
    expect((await repo.impact(epic)).map((m) => m.id)).toContain(nfr.id);
    await repo.unlink(nfr.id, "derives_from", epic, RJ);
    const down = await repo.trace(epic, "down");
    expect(down.chains.flat().map((s) => s.id)).not.toContain(nfr.id);
    expect((await repo.impact(epic)).map((m) => m.id)).not.toContain(nfr.id);
    expect((await repo.history(nfr.id)).some((e) => e.action === "unlinked" && e.target === epic)).toBe(true);
    void story;
  });
});
