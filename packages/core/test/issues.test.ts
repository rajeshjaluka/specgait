// ST-003-007 Record an issue against an artifact (ADR-007). Pending until its build pull request (DS-010).
import { describe, expect } from "vitest";
import { sprintFor, storyWith } from "./support/ep003.ts";
import { gitRepo } from "./support/git-repo.ts";
import { agent, approve, RJ, refused, user } from "./support/helpers.ts";
import { pending } from "./support/pending.ts";

const BEN = user("ben"); // developer, not a business user (TEAM)
const CY = user("cy"); // business user (TEAM)

async function assertionAndAdr() {
  const repo = await gitRepo().open();
  const { epic } = await sprintFor(repo);
  const a = await storyWith(repo, epic, "A", 1);
  const assertion = a.assertions[0] ?? "";
  const adr = await repo.create({
    type: "adr",
    title: "An ADR",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: assertion }],
    actor: RJ,
  });
  await repo.submit(adr.id, RJ);
  await approve(repo, adr.id, RJ.name, "developer");
  return { repo, assertion, adr: adr.id };
}

/** An approved issue against target, and target's next version linked back to it by caused_by, approved. */
async function changedFor(repo: Awaited<ReturnType<typeof assertionAndAdr>>["repo"], target: string) {
  const [issue] = await repo.newIssue({ title: "I", description: "D", affects: [target], owner: RJ.name, actor: RJ });
  const id = issue?.id ?? "";
  await repo.submit(id, RJ);
  await approve(repo, id, CY.name, "business-user");
  await repo.edit(target, RJ);
  await repo.save(target, RJ);
  await repo.link(target, "caused_by", id, RJ);
  await repo.submit(target, RJ);
  await approve(repo, target, CY.name, "business-user");
  return id;
}

describe("ST-003-007 Record an issue against an artifact", () => {
  pending(
    "BA-003-007-001 records an ISS draft with an affects link, one issue per gate joined by shares_cause",
    async () => {
      const { repo, assertion, adr } = await assertionAndAdr();
      const one = await repo.newIssue({
        title: "Wrong limit",
        description: "Too low",
        affects: [assertion],
        owner: RJ.name,
        actor: agent(),
      });
      expect(one).toHaveLength(1);
      expect(one[0]).toMatchObject({ id: expect.stringMatching(/^ISS-\d{3}$/), status: "draft" });
      const split = await repo.newIssue({
        title: "Both wrong",
        description: "D",
        affects: [assertion, adr],
        owner: RJ.name,
        actor: RJ,
      });
      expect(split).toHaveLength(2);
      const second = await repo.show(split[1]?.id ?? "");
      expect(second.parents).toContainEqual({ type: "shares_cause", id: split[0]?.id });
      expect(second.parents.filter((l) => l.type === "affects")).toHaveLength(1);
    },
  );

  pending("BA-003-007-002 an issue is reviewed by the gate group of the artifact it affects", async () => {
    const { repo, assertion } = await assertionAndAdr();
    const [issue] = await repo.newIssue({
      title: "I",
      description: "D",
      affects: [assertion],
      owner: RJ.name,
      actor: RJ,
    });
    await repo.submit(issue?.id ?? "", RJ);
    await refused(repo.decide(issue?.id ?? "", { outcome: "approve", role: "developer", actor: BEN }), "not_a_member");
    const result = await repo.decide(issue?.id ?? "", { outcome: "approve", role: "business-user", actor: CY });
    expect(result.artifact.status).toBe("approved");
  });

  pending(
    "BA-003-007-003 an increment can implement an approved issue, and the next version links back to it",
    async () => {
      const { repo, assertion } = await assertionAndAdr();
      const [issue] = await repo.newIssue({
        title: "I",
        description: "D",
        affects: [assertion],
        owner: RJ.name,
        actor: RJ,
      });
      const id = issue?.id ?? "";
      await repo.submit(id, RJ);
      await approve(repo, id, CY.name, "business-user");
      const inc = await repo.createIncrement({ implements: [id], actor: RJ });
      expect(inc.implements).toEqual([id]);
      await repo.edit(assertion, RJ);
      await repo.save(assertion, RJ);
      await repo.link(assertion, "caused_by", id, RJ);
      expect((await repo.show(assertion)).parents).toContainEqual({ type: "caused_by", id });
    },
  );

  pending("BA-003-007-004 tracing an artifact changed for an issue shows the issue and its affects link", async () => {
    const { repo, assertion } = await assertionAndAdr();
    const id = await changedFor(repo, assertion);
    const up = await repo.trace(assertion, "up");
    expect(up.chains.flat()).toContainEqual({ id, link: "caused_by" });
    expect((await repo.show(id)).parents).toContainEqual({ type: "affects", id: assertion });
  });

  pending(
    "EV-046 a developer outside business-user is refused; a business user approves; the trace shows the issue",
    async () => {
      const { repo, assertion } = await assertionAndAdr();
      const [issue] = await repo.newIssue({
        title: "Tester found",
        description: "D",
        affects: [assertion],
        owner: RJ.name,
        actor: RJ,
      });
      const id = issue?.id ?? "";
      await repo.submit(id, RJ);
      await refused(repo.decide(id, { outcome: "approve", role: "developer", actor: BEN }), "not_a_member");
      expect((await approve(repo, id, CY.name, "business-user")).artifact.status).toBe("approved");
      await repo.edit(assertion, RJ);
      await repo.save(assertion, RJ);
      await repo.link(assertion, "caused_by", id, RJ);
      await repo.submit(assertion, RJ);
      await approve(repo, assertion, CY.name, "business-user");
      expect((await repo.trace(assertion, "up")).chains.flat()).toContainEqual({ id, link: "caused_by" });
      expect((await repo.show(id)).parents).toContainEqual({ type: "affects", id: assertion });
    },
  );

  pending("T-15 an issue's gate comes from what it affects and cannot be routed to a weaker group", async () => {
    const { repo, adr } = await assertionAndAdr();
    const [issue] = await repo.newIssue({ title: "I", description: "D", affects: [adr], owner: RJ.name, actor: RJ });
    await repo.submit(issue?.id ?? "", RJ);
    await refused(
      repo.decide(issue?.id ?? "", { outcome: "approve", role: "business-user", actor: CY }),
      "not_a_member",
    );
  });
});
