// ST-003-005 Keep each PR within its review-size budget; ST-003-006 Describe a PR from its increment (ADR-006).
// Pending until their build pull requests (DS-010).
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect } from "vitest";
import { setSettings, sprintFor, storyWith } from "./support/ep003.ts";
import { REPO_ROOT } from "./support/fixture-writer.ts";
import { gitRepo, lines } from "./support/git-repo.ts";
import { approve, RJ } from "./support/helpers.ts";
import { pending } from "./support/pending.ts";

async function onBranch(files: Record<string, string>, stories = 1) {
  const g = gitRepo();
  const repo = await g.open();
  const { epic } = await sprintFor(repo);
  const made = [];
  for (let i = 0; i < stories; i++) made.push(await storyWith(repo, epic, `S${i + 1}`));
  g.branch("work");
  const inc = await repo.createIncrement({ implements: made.map((s) => s.story), actor: RJ });
  g.commit(files, "Work");
  return { g, repo, epic, stories: made, inc: inc.increment.id };
}

describe("ST-003-005 Keep each pull request within its review-size budget", () => {
  pending(
    "BA-003-005-001 counts added plus removed lines, less excluded paths, and lists what was excluded",
    async () => {
      const { repo, inc } = await onBranch({
        "src/a.ts": lines(100),
        "pnpm-lock.yaml": lines(900),
        "gen/x.ts": lines(50),
      });
      await setSettings(repo, { exclude: ["pnpm-lock.yaml", "gen/**"] });
      const size = await repo.incrementSize(inc);
      expect(size.changedLines).toBe(100);
      expect(size.excluded.map((f) => f.path).sort()).toEqual(["gen/x.ts", "pnpm-lock.yaml"]);
    },
  );

  pending(
    "BA-003-005-002 over budget is a warning with the count, budget and largest files, never a refusal",
    async () => {
      const { repo, inc } = await onBranch({ "src/a.ts": lines(450), "src/b.ts": lines(20) });
      const size = await repo.incrementSize(inc);
      expect(size).toMatchObject({ changedLines: 470, budget: 400, over: true });
      expect(size.largest[0]).toEqual({ path: "src/a.ts", added: 450, removed: 0 });
    },
  );

  pending(
    "BA-003-005-003 an over-budget increment of several stories suggests one increment per story with estimates",
    async () => {
      const { repo, inc, stories } = await onBranch({ "src/a.ts": lines(300), "src/b.ts": lines(250) }, 2);
      const size = await repo.incrementSize(inc);
      expect(size.suggestedSplit.map((s) => s.stories)).toEqual(stories.map((s) => [s.story]));
      expect(size.suggestedSplit.every((s) => s.estimatedLines > 0)).toBe(true);
    },
  );

  pending("BA-003-005-004 an over-budget increment with a recorded reason shows the reason", async () => {
    const { repo, inc } = await onBranch({ "src/a.ts": lines(500) });
    await repo.setIncrementReason(inc, "One migration that cannot be split", RJ);
    expect((await repo.incrementSize(inc)).reason).toBe("One migration that cannot be split");
  });

  pending("BA-003-005-005 each part of a stack is counted on its own and named part n of m", async () => {
    const { g, repo, inc } = await onBranch({ "src/a.ts": lines(300) });
    g.branch("work-2", "work");
    const part2 = await repo.splitIncrement(inc, RJ);
    g.commit({ "src/b.ts": lines(250) }, "Part 2");
    expect(await repo.incrementSize(inc, "main")).toMatchObject({ part: 1, of: 2, changedLines: 300 });
    expect(await repo.incrementSize(part2.increment.id, "work")).toMatchObject({ part: 2, of: 2, changedLines: 250 });
  });

  pending(
    "EV-042 120 lines in src and 3,000 in pnpm-lock.yaml count as 120, within 400, with the lock file excluded",
    async () => {
      const { repo, inc } = await onBranch({ "src/a.ts": lines(120), "pnpm-lock.yaml": lines(3000) });
      const size = await repo.incrementSize(inc);
      expect(size).toMatchObject({ changedLines: 120, budget: 400, over: false });
      expect(size.excluded.map((f) => f.path)).toContain("pnpm-lock.yaml");
    },
  );

  pending("EV-043 ST-A at 300 and ST-B at 250 lines report 550 of 400 with a split per story", async () => {
    const { repo, inc, stories } = await onBranch({ "src/a.ts": lines(300), "src/b.ts": lines(250) }, 2);
    const size = await repo.incrementSize(inc);
    expect(size).toMatchObject({ changedLines: 550, budget: 400, over: true });
    expect(size.suggestedSplit).toHaveLength(stories.length);
  });

  pending("NFR-014 the size check of 5,000 lines in 500 files takes under 5 seconds", async () => {
    const files: Record<string, string> = {};
    for (let i = 0; i < 500; i++) files[`src/f${i}.ts`] = lines(10);
    const { repo, inc } = await onBranch(files);
    const start = performance.now();
    await repo.incrementSize(inc);
    expect(performance.now() - start).toBeLessThan(5_000);
  });
});

describe("ST-003-006 Describe a pull request from its increment", () => {
  pending(
    "BA-003-006-001 lists the implemented items with titles under the repository's template headings",
    async () => {
      const { g, repo, inc } = await onBranch({ "src/a.ts": lines(20) });
      copyFileSync(join(REPO_ROOT, "PULL_REQUEST_TEMPLATE.md"), join(g.dir, "PULL_REQUEST_TEMPLATE.md"));
      const { markdown } = await repo.describeIncrement(inc);
      expect(markdown).toContain("## Summary");
      expect(markdown).toContain("## Checklist");
      expect(markdown).toMatch(/ST-\d{3}-\d{3} S1/);
    },
  );

  pending("BA-003-006-002 lists the tests and evals that verify the items and whether each passes", async () => {
    const { repo, inc, stories } = await onBranch({ "src/a.ts": lines(20) });
    const ev = await repo.create({
      type: "eval",
      title: "Checks S1",
      owner: RJ.name,
      parents: [{ type: "derives_from", id: stories[0]?.assertions[0] ?? "" }],
      actor: RJ,
    });
    await repo.link(ev.id, "verifies", stories[0]?.assertions[0] ?? "", RJ);
    await repo.submit(ev.id, RJ);
    await approve(repo, ev.id, RJ.name, "developer");
    const { markdown } = await repo.describeIncrement(inc);
    expect(markdown).toContain(ev.id);
    expect(markdown).toMatch(/pass|fail|not run/i);
  });

  pending("BA-003-006-003 states the changed-line count, the budget and any recorded reason", async () => {
    const { repo, inc } = await onBranch({ "src/a.ts": lines(450) });
    await repo.setIncrementReason(inc, "Generated client", RJ);
    const { markdown } = await repo.describeIncrement(inc);
    expect(markdown).toContain("450 of 400");
    expect(markdown).toContain("Generated client");
  });

  pending(
    "EV-044 the description lists ST-A, EV-X as passing and 180 of 400 lines under the template headings",
    async () => {
      const { g, repo, inc, stories } = await onBranch({ "src/a.ts": lines(180) });
      copyFileSync(join(REPO_ROOT, "PULL_REQUEST_TEMPLATE.md"), join(g.dir, "PULL_REQUEST_TEMPLATE.md"));
      const { markdown } = await repo.describeIncrement(inc);
      expect(markdown).toContain(stories[0]?.story ?? "missing");
      expect(markdown).toContain("180 of 400");
      expect(markdown).toContain("## Summary");
    },
  );
});
