// EV-001 to EV-016: the seed evals from Step 1.6, run against the committed fixtures in fixtures/.
import { describe, expect, it } from "vitest";
import { GRAPH as G } from "./support/fixture-writer.ts";
import { agent, approve, fromFixture, RJ, refused, saveContent, statusOf, user } from "./support/helpers.ts";

type Repo = Awaited<ReturnType<typeof fromFixture>>;
const ALL = Object.values(G);

async function approveNewVersion(repo: Repo, id: string, role: string) {
  await saveContent(repo, id, "Changed");
  await repo.submit(id, RJ);
  return approve(repo, id, RJ.name, role);
}

async function staleIds(repo: Repo) {
  const stale: string[] = [];
  for (const id of ALL) if ((await statusOf(repo, id)) === "stale") stale.push(id);
  return stale.sort();
}

const A = G.assertion;

describe("Seed evals (fixtures/graph-basic)", () => {
  it("EV-001 approving a new assertion version marks the test, ADR and increment stale, nothing upstream", async () => {
    const repo = await fromFixture("graph-basic");
    await approveNewVersion(repo, A, "business-user");
    expect(await staleIds(repo)).toEqual([G.adr, G.test, G.increment].sort());
  });

  it("EV-002 approving a new story version marks everything below it stale, with the path", async () => {
    const repo = await fromFixture("graph-basic");
    await approveNewVersion(repo, G.story, "business-user");
    expect(await staleIds(repo)).toEqual([A, G.test, G.adr, G.increment].sort());
    const mark = (await repo.history(G.test)).find((e) => e.action === "marked_stale");
    expect(mark?.path?.[0]).toBe(G.story);
    expect(mark?.path?.at(-1)).toBe(G.test);
  });

  it("EV-003 approving a new foundation version marks only the increment stale", async () => {
    const repo = await fromFixture("graph-basic");
    await approveNewVersion(repo, G.foundation, "tech-lead");
    expect(await staleIds(repo)).toEqual([G.increment]);
  });

  it("EV-004 saving a draft change marks nothing stale", async () => {
    const repo = await fromFixture("graph-basic");
    await saveContent(repo, A, "Draft only");
    expect(await staleIds(repo)).toEqual([]);
  });

  it("EV-011 a derives-from link from the story to the assertion is refused with the cycle shown", async () => {
    const repo = await fromFixture("graph-basic");
    const error = await refused(repo.link(G.story, "derives_from", A, RJ), "cycle");
    expect(error.message).toContain(`${G.story} -> ${A} -> ${G.story}`);
  });

  it("EV-012 an impact preview of a story change lists everything below it and changes nothing", async () => {
    const repo = await fromFixture("graph-basic");
    const preview = await repo.impact(G.story);
    expect(preview.map((m) => m.id).sort()).toEqual([A, G.test, G.adr, G.increment].sort());
    expect(await staleIds(repo)).toEqual([]);
  });

  it("EV-013 removing the verifies link shows a coverage gap, not ready, and the removal in history", async () => {
    const repo = await fromFixture("graph-basic");
    await repo.unlink(G.test, "verifies", A, RJ);
    const coverage = await repo.coverage([G.epic]);
    expect(coverage.epics[0]?.assertions.find((a) => a.id === A)?.gap).toBe(true);
    const readiness = await repo.readiness([G.epic]);
    expect(readiness.ready).toBe(false);
    expect(readiness.unverified).toEqual([A]);
    expect((await repo.history(G.test)).some((e) => e.action === "unlinked" && e.link === "verifies")).toBe(true);
  });
});

describe("Seed evals (quorum and decision fixtures)", () => {
  it("EV-005 60 percent of 5: proposed after 2 approvals, approved after 3", async () => {
    const repo = await fromFixture("quorum-60-percent-of-5");
    await approve(repo, A, "ann", "business-user");
    await approve(repo, A, "ben", "business-user");
    expect(await statusOf(repo, A)).toBe("proposed");
    await approve(repo, A, "cy", "business-user");
    expect(await statusOf(repo, A)).toBe("approved");
  });

  it("EV-006 50 percent of 4: approved after 2", async () => {
    const repo = await fromFixture("quorum-50-percent-of-4");
    await approve(repo, A, "ann", "business-user");
    await approve(repo, A, "ben", "business-user");
    expect(await statusOf(repo, A)).toBe("approved");
  });

  it("EV-007 50 percent of 3 rounds up to 2", async () => {
    const repo = await fromFixture("quorum-50-percent-of-3");
    await approve(repo, A, "ann", "business-user");
    expect(await statusOf(repo, A)).toBe("proposed");
    await approve(repo, A, "ben", "business-user");
    expect(await statusOf(repo, A)).toBe("approved");
  });

  it("EV-008 per-role 50 percent: short on business users after the developers, approved after one business user", async () => {
    const repo = await fromFixture("per-role-2-developers-2-business-users");
    await approve(repo, A, "dan", "developer");
    const second = await approve(repo, A, "dora", "developer");
    expect(second.shortRoles).toEqual(["business-user"]);
    expect(await statusOf(repo, A)).toBe("proposed");
    await approve(repo, A, "bea", "business-user");
    expect(await statusOf(repo, A)).toBe("approved");
  });

  it("EV-009 a group of 2 with a quorum of 3 is rejected", async () => {
    await refused(fromFixture("quorum-larger-than-group"), "quorum_invalid");
  });

  it("EV-010 an agent cannot approve", async () => {
    const repo = await fromFixture("single-member");
    await refused(repo.decide(A, { outcome: "approve", role: "business-user", actor: agent() }), "agent_cannot_decide");
    expect(await statusOf(repo, A)).toBe("proposed");
  });

  it("EV-014 returns: proposed after one, refused without feedback, draft after the second, both feedback stored", async () => {
    const repo = await fromFixture("returns-3-members-quorum-2");
    await repo.decide(A, { outcome: "return", role: "business-user", feedback: "First", actor: user("ann") });
    expect(await statusOf(repo, A)).toBe("proposed");
    await refused(repo.decide(A, { outcome: "return", role: "business-user", actor: user("ben") }), "invalid_field");
    await repo.decide(A, { outcome: "return", role: "business-user", feedback: "Second", actor: user("ben") });
    expect(await statusOf(repo, A)).toBe("draft");
    const feedback = (await repo.history(A)).filter((e) => e.action === "returned").map((e) => e.feedback);
    expect(feedback).toEqual(["First", "Second"]);
  });

  it("EV-015 the owner's approval does not count in a group of 2 but counts in a group of 1", async () => {
    const pair = await fromFixture("owner-in-group-of-2");
    await approve(pair, A, "ann", "business-user");
    expect(await statusOf(pair, A)).toBe("proposed");
    await approve(pair, A, "ben", "business-user");
    expect(await statusOf(pair, A)).toBe("approved");
    const alone = await fromFixture("owner-alone");
    await approve(alone, A, "ann", "business-user");
    expect(await statusOf(alone, A)).toBe("approved");
  });

  it("EV-016 park, readiness lists it apart, reactivate keeps the reason", async () => {
    const repo = await fromFixture("single-member");
    await repo.decide(A, { outcome: "park", role: "business-user", reason: "Next sprint", actor: RJ });
    expect(await statusOf(repo, A)).toBe("parked");
    expect((await repo.parked()).map((a) => a.id)).toEqual([A]);
    const readiness = await repo.readiness(["EP-001"]);
    expect(readiness.parked).toEqual([A]);
    expect(readiness.notApproved).not.toContain(A);
    await repo.reactivate(A, RJ);
    expect(await statusOf(repo, A)).toBe("draft");
    expect((await repo.history(A)).find((e) => e.action === "parked")?.reason).toBe("Next sprint");
  });
});
