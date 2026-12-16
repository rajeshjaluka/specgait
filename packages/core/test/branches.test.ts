// ST-003-001 Clean up branches after merge (ADR-006). Pending until its build pull request (DS-010).
import { execFileSync } from "node:child_process";
import { describe, expect } from "vitest";
import { gitRepo, lines } from "./support/git-repo.ts";
import { agent, refused, user } from "./support/helpers.ts";
import { pending } from "./support/pending.ts";

const BEN = user("ben"); // developer-group member (TEAM)
const CY = user("cy"); // business user: neither A's author nor a developer

/** EV-034's repository: A squash-merged, B merge-committed, C squashed then changed, D unmerged. */
function fourBranches() {
  const g = gitRepo();
  g.branch("a");
  g.commit({ "src/a.ts": lines(10, "a") }, "A", "Ann");
  g.push("a");
  const aCommit = g.squashMerge("a");
  g.branch("b");
  g.commit({ "src/b.ts": lines(10, "b") }, "B", "Bob");
  g.push("b");
  const bCommit = g.mergeCommit("b");
  g.branch("c");
  g.commit({ "src/c.ts": lines(10, "c") }, "C", "Cam");
  g.push("c");
  g.squashMerge("c");
  g.git(["checkout", "-q", "c"]);
  g.commit({ "src/c.ts": lines(12, "c") }, "C more", "Cam");
  g.push("c");
  g.branch("d");
  g.commit({ "src/d.ts": lines(10, "d") }, "D", "Dee");
  g.push("d");
  g.git(["checkout", "-q", "main"]);
  return { g, aCommit, bCommit };
}

const remoteBranches = (dir: string) =>
  execFileSync("git", ["ls-remote", "--heads", "origin"], { cwd: dir, encoding: "utf8" });

describe("ST-003-001 Clean up branches after merge", () => {
  pending(
    "BA-003-001-003 lists merged, squashed and rebased branches with the main commit, and deletes only after confirmation",
    async () => {
      const { g, aCommit } = fourBranches();
      const repo = await g.open();
      const report = await repo.branches();
      expect(report.offered).toContainEqual(
        expect.objectContaining({ branch: "a", how: "squashed", commit: aCommit, authors: ["Ann"] }),
      );
      expect(remoteBranches(g.dir)).toContain("refs/heads/a");
      const done = await repo.deleteBranches(["a"], BEN);
      expect(done.deleted).toEqual(["a"]);
      expect(remoteBranches(g.dir)).not.toContain("refs/heads/a");
    },
  );

  pending("BA-003-001-004 never offers a branch with any change not on main, and says why it is kept", async () => {
    const { g } = fourBranches();
    const report = await (await g.open()).branches();
    const offered = report.offered.map((b) => b.branch);
    expect(offered).not.toContain("c");
    expect(offered).not.toContain("d");
    expect(report.kept).toContainEqual({ branch: "c", reason: expect.stringContaining("not found on main") });
    expect(report.kept).toContainEqual({ branch: "d", reason: expect.stringContaining("not found on main") });
  });

  pending("BA-003-001-005 sync switches to main, pulls and prunes deleted remote branches", async () => {
    const { g } = fourBranches();
    const repo = await g.open();
    g.git(["checkout", "-q", "d"]);
    g.git(["push", "-q", "origin", "--delete", "b"]);
    const result = await repo.sync();
    expect(result).toMatchObject({ branch: "main", pulled: true });
    expect(result.pruned).toContain("origin/b");
    expect(g.git(["branch", "--show-current"])).toBe("main");
  });

  pending("EV-034 offers A and B, keeps C and D, deletes A only for its author or a developer", async () => {
    const { g, aCommit, bCommit } = fourBranches();
    const repo = await g.open();
    const report = await repo.branches();
    expect(report.offered.map((b) => [b.branch, b.commit]).sort()).toEqual([
      ["a", aCommit],
      ["b", bCommit],
    ]);
    expect(report.kept.map((b) => b.branch).sort()).toEqual(["c", "d"]);
    await refused(repo.deleteBranches(["a"], CY), "not_allowed_to_delete");
    expect(remoteBranches(g.dir)).toContain("refs/heads/a");
    expect((await repo.deleteBranches(["a"], BEN)).deleted).toEqual(["a"]);
  });

  pending("EV-035 refuses an agent that asks to delete a merged branch, and the branch stays", async () => {
    const { g } = fourBranches();
    const repo = await g.open();
    await refused(repo.deleteBranches(["a"], agent()), "agent_cannot_delete");
    expect(remoteBranches(g.dir)).toContain("refs/heads/a");
  });

  pending(
    "T-12 treats a branch name as data: an option-like or shell-like name is refused and runs nothing",
    async () => {
      const { g } = fourBranches();
      const repo = await g.open();
      for (const name of ["--upload-pack=touch /tmp/pwned", "a; rm -rf .", "$(touch x)"]) {
        await refused(repo.deleteBranches([name], BEN), "branch_not_offered");
      }
      expect(remoteBranches(g.dir)).toContain("refs/heads/a");
    },
  );

  pending("T-13 deletes nothing when any named branch is not offered", async () => {
    const { g } = fourBranches();
    const repo = await g.open();
    await refused(repo.deleteBranches(["a", "d"], BEN), "branch_not_offered");
    expect(remoteBranches(g.dir)).toContain("refs/heads/a");
    expect(remoteBranches(g.dir)).toContain("refs/heads/d");
  });

  pending("T-16 copies no git credential or remote URL with a token into the report or history", async () => {
    const { g } = fourBranches();
    g.git(["remote", "set-url", "--push", "origin", `https://user:ghp_${"x".repeat(36)}@example.com/r.git`]);
    const repo = await g.open();
    const report = await repo.branches();
    expect(JSON.stringify(report)).not.toMatch(/ghp_|user:/);
  });
});
