// ST-001-004 Approve versions through gates
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_GROUPS, group } from "./support/fixture-writer.ts";
import { agent, approve, emptyRepo, RJ, refused, statusOf, user } from "./support/helpers.ts";

/** A repository whose business-user group (which gates epics) is the given group, with one proposed epic. */
async function proposedEpic(
  members: string[],
  quorum: number | string,
  scope: "overall" | "per_role" = "overall",
  owner = RJ.name,
) {
  const repo = await emptyRepo({ ...DEFAULT_GROUPS, "business-user": group(members, quorum, scope) });
  const epic = await repo.create({ type: "epic", title: "E", owner, actor: user(owner) });
  await repo.submit(epic.id, user(owner));
  return { repo, id: epic.id };
}

const bu = (...names: string[]) => names.map((n) => `${n} (business-user)`);

describe("ST-001-004 Approve versions through gates", () => {
  it("BA-001-004-001 rejects a quorum that is zero, negative, larger than the group, or a percentage outside 1 to 100", async () => {
    for (const quorum of [0, -1, 3, "0%", "101%"]) {
      await refused(
        emptyRepo({ ...DEFAULT_GROUPS, "business-user": group(bu("ann", "ben"), quorum) }),
        "quorum_invalid",
      );
    }
  });

  it("BA-001-004-002 approves when N distinct members have approved under a numeric overall quorum", async () => {
    const { repo, id } = await proposedEpic(bu("ann", "ben", "cy"), 2);
    await approve(repo, id, "ann", "business-user");
    expect(await statusOf(repo, id)).toBe("proposed");
    await approve(repo, id, "ben", "business-user");
    expect(await statusOf(repo, id)).toBe("approved");
  });

  it("BA-001-004-003 approves when approvals reach P percent of the group, rounded up", async () => {
    const { repo, id } = await proposedEpic(bu("ann", "ben", "cy"), "50%");
    await approve(repo, id, "ann", "business-user");
    expect(await statusOf(repo, id)).toBe("proposed");
    await approve(repo, id, "ben", "business-user");
    expect(await statusOf(repo, id)).toBe("approved");
  });

  it("BA-001-004-004 applies a per-role quorum to each role and names each role that is short", async () => {
    const { repo, id } = await proposedEpic(["dan (developer)", "bea (business-user)"], 1, "per_role");
    const result = await approve(repo, id, "dan", "developer");
    expect(result.quorumMet).toBe(false);
    expect(result.shortRoles).toEqual(["business-user"]);
    expect(await statusOf(repo, id)).toBe("proposed");
  });

  it("BA-001-004-005 refuses approval by a non-member or by an agent", async () => {
    const { repo, id } = await proposedEpic(bu("ann"), 1);
    await refused(approve(repo, id, "mallory", "business-user"), "not_a_member");
    await refused(
      repo.decide(id, { outcome: "approve", role: "business-user", actor: agent("4.6") }),
      "agent_cannot_decide",
    );
    expect(await statusOf(repo, id)).toBe("proposed");
  });

  it("BA-001-004-006 counts a member who approves twice only once", async () => {
    const { repo, id } = await proposedEpic(bu("ann", "ben"), 2);
    await approve(repo, id, "ann", "business-user");
    const again = await approve(repo, id, "ann", "business-user");
    expect(again.quorumMet).toBe(false);
    expect(await statusOf(repo, id)).toBe("proposed");
  });

  it("BA-001-004-007 shows approver, time, version, quorum policy, membership and evidence, unchanged by later membership changes", async () => {
    const { repo, id } = await proposedEpic(bu("ann", "ben"), 1);
    await repo.decide(id, { outcome: "approve", role: "business-user", evidence: ["PR #1"], actor: user("ben") });
    const [record] = await repo.approvals(id, 1);
    expect(record).toMatchObject({
      approver: "ben",
      role: "business-user",
      version: 1,
      quorumPolicy: "1, overall",
      membership: ["ann", "ben"],
      evidence: ["PR #1"],
    });
    expect(record?.at).toMatch(/^\d{4}-/);
    // Membership change: FND-003 version 2 removes ben. The record and the approval stand.
    const { draftPath } = await repo.edit("FND-003", RJ);
    writeFileSync(
      draftPath,
      readFileSync(draftPath, "utf8").replace("ann (business-user), ben (business-user)", "ann (business-user)"),
    );
    await repo.save("FND-003", RJ);
    await repo.submit("FND-003", RJ);
    await approve(repo, "FND-003", RJ.name, "tech-lead");
    expect(await statusOf(repo, id)).toBe("approved");
    expect((await repo.approvals(id, 1))[0]?.membership).toEqual(["ann", "ben"]);
  });

  it("BA-001-004-008 stores return feedback against the version, refuses a return without feedback, and sends it to draft at quorum", async () => {
    const { repo, id } = await proposedEpic(bu("ann", "ben", "cy"), 2);
    await refused(repo.decide(id, { outcome: "return", role: "business-user", actor: user("ann") }), "invalid_field");
    await repo.decide(id, { outcome: "return", role: "business-user", feedback: "Name the owner", actor: user("ann") });
    expect(await statusOf(repo, id)).toBe("proposed");
    await repo.decide(id, {
      outcome: "return",
      role: "business-user",
      feedback: "See attached notes",
      attachment: "notes.md",
      actor: user("ben"),
    });
    expect(await statusOf(repo, id)).toBe("draft");
    const returns = (await repo.history(id)).filter((e) => e.action === "returned");
    expect(returns.map((e) => e.feedback)).toEqual(["Name the owner", "See attached notes"]);
    expect(returns[1]?.attachment).toBe("notes.md");
  });

  it("BA-001-004-009 records but does not count the owner's approval in a larger group; counts it in a group of one", async () => {
    const big = await proposedEpic(bu("ann", "ben"), 1, "overall", "ann");
    const own = await approve(big.repo, big.id, "ann", "business-user");
    expect(own.counted).toBe(false);
    expect(await statusOf(big.repo, big.id)).toBe("proposed");
    expect((await big.repo.history(big.id)).some((e) => e.action === "approved" && e.actor === "ann")).toBe(true);
    const solo = await proposedEpic(bu("ann"), 1, "overall", "ann");
    expect((await approve(solo.repo, solo.id, "ann", "business-user")).counted).toBe(true);
    expect(await statusOf(solo.repo, solo.id)).toBe("approved");
  });

  it("BA-001-004-010 parks at quorum with reasons stored, lists it as parked, never stale; the owner may park their own draft", async () => {
    const { repo, id } = await proposedEpic(bu("ann", "ben"), 2);
    await repo.decide(id, { outcome: "park", role: "business-user", reason: "Budget", actor: user("ann") });
    expect(await statusOf(repo, id)).toBe("proposed");
    await repo.decide(id, { outcome: "park", role: "business-user", reason: "Later", actor: user("ben") });
    expect(await statusOf(repo, id)).toBe("parked");
    expect((await repo.parked()).map((a) => a.id)).toContain(id);
    const draft = await repo.create({ type: "epic", title: "Mine", owner: RJ.name, actor: RJ });
    await repo.decide(draft.id, { outcome: "park", role: "business-user", reason: "Idea for later", actor: RJ });
    expect(await statusOf(repo, draft.id)).toBe("parked");
  });
});
