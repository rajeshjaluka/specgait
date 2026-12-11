// ST-001-003 Manage the status lifecycle
import { describe, expect, it } from "vitest";
import { approve, approvedChain, emptyRepo, RJ, refused, saveContent, statusOf } from "./support/helpers.ts";

describe("ST-001-003 Manage the status lifecycle", () => {
  it("BA-001-003-001 submitting a draft makes it proposed", async () => {
    const repo = await emptyRepo();
    const epic = await repo.create({ type: "epic", title: "E", owner: RJ.name, actor: RJ });
    expect((await repo.submit(epic.id, RJ)).status).toBe("proposed");
  });

  it("BA-001-003-002 refuses transitions outside the allowed set and leaves the status unchanged", async () => {
    const repo = await emptyRepo();
    const epic = await repo.create({ type: "epic", title: "E", owner: RJ.name, actor: RJ });
    // draft -> approved is not allowed
    await refused(approve(repo, epic.id, RJ.name, "business-user"), "transition_not_allowed");
    expect(await statusOf(repo, epic.id)).toBe("draft");
    // approved -> proposed is not allowed
    await repo.submit(epic.id, RJ);
    await approve(repo, epic.id, RJ.name, "business-user");
    await refused(repo.submit(epic.id, RJ), "transition_not_allowed");
    expect(await statusOf(repo, epic.id)).toBe("approved");
    // approved -> parked is not allowed
    await refused(
      repo.decide(epic.id, { outcome: "park", role: "business-user", reason: "r", actor: RJ }),
      "transition_not_allowed",
    );
    // parked -> approved is not allowed
    const other = await repo.create({ type: "epic", title: "E2", owner: RJ.name, actor: RJ });
    await repo.decide(other.id, { outcome: "park", role: "business-user", reason: "Later", actor: RJ });
    await refused(approve(repo, other.id, RJ.name, "business-user"), "transition_not_allowed");
    expect(await statusOf(repo, other.id)).toBe("parked");
  });

  it("BA-001-003-003 saving over an approved version creates a draft and keeps the approved baseline", async () => {
    const repo = await emptyRepo();
    const { assertion } = await approvedChain(repo);
    const saved = await saveContent(repo, assertion, "Changed");
    expect(saved).toMatchObject({ version: 2, status: "draft" });
    expect(await statusOf(repo, assertion, 1)).toBe("approved");
  });

  it("BA-001-003-004 approving a new version supersedes the previous approved version", async () => {
    const repo = await emptyRepo();
    const { assertion } = await approvedChain(repo);
    await saveContent(repo, assertion, "Changed");
    await repo.submit(assertion, RJ);
    await approve(repo, assertion, RJ.name, "business-user");
    expect(await statusOf(repo, assertion, 2)).toBe("approved");
    expect(await statusOf(repo, assertion, 1)).toBe("superseded");
  });

  it("BA-001-003-005 reactivating a parked version makes it draft, keeps earlier outcomes visible, and records it", async () => {
    const repo = await emptyRepo();
    const epic = await repo.create({ type: "epic", title: "E", owner: RJ.name, actor: RJ });
    await repo.submit(epic.id, RJ);
    await repo.decide(epic.id, { outcome: "park", role: "business-user", reason: "Next quarter", actor: RJ });
    expect((await repo.reactivate(epic.id, RJ)).status).toBe("draft");
    const history = await repo.history(epic.id);
    expect(history.find((e) => e.action === "parked")?.reason).toBe("Next quarter");
    expect(history.at(-1)).toMatchObject({ action: "reactivated", actor: RJ.name });
  });
});
