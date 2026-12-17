// Shared setup for EP-003 tests. The workflow definition is the artifact WF-001 (ADR-005).
import { readFileSync, writeFileSync } from "node:fs";
import type { Repo } from "@specgait/core";
import { approve, RJ } from "./helpers.ts";

/**
 * In the EP-003 test team (git-repo.ts TEAM) the business-user group has two people, so the owner's own vote does
 * not count (FND-003 rule 4). Cy, the other business user, approves what rajeshjaluka owns.
 */
const BUSINESS_REVIEWER = "cy";

/** Changes WF-001's settings block through edit, save, submit and a tech-lead approval (BA-003-002-004). */
export async function setSettings(repo: Repo, increments: Record<string, unknown>, tests?: Record<string, unknown>) {
  const { draftPath } = await repo.edit("WF-001", RJ);
  const text = readFileSync(draftPath, "utf8").replace(/\nsettings:[\s\S]*$/, "");
  const testsLine = tests ? `  tests: ${JSON.stringify(tests)}\n` : "";
  writeFileSync(draftPath, `${text}\nsettings:\n  increments: ${JSON.stringify(increments)}\n${testsLine}`);
  await repo.save("WF-001", RJ);
  await repo.submit("WF-001", RJ);
  return approve(repo, "WF-001", RJ.name, "tech-lead");
}

/** An approved story with n approved assertions under the given epic. */
export async function storyWith(repo: Repo, epic: string, title: string, n = 2, assertionParents: string[] = []) {
  const story = await repo.create({
    type: "story",
    title,
    owner: RJ.name,
    parents: [{ type: "derives_from", id: epic }],
    actor: RJ,
  });
  await repo.submit(story.id, RJ);
  await approve(repo, story.id, BUSINESS_REVIEWER, "business-user");
  const assertions: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = await repo.create({
      type: "assertion",
      title: `${title} assertion ${i + 1}`,
      owner: RJ.name,
      parents: [
        { type: "derives_from", id: story.id },
        ...assertionParents.map((id) => ({ type: "derives_from" as const, id })),
      ],
      content: "Given a thing, when it happens, then it works.",
      actor: RJ,
    });
    await repo.submit(a.id, RJ);
    await approve(repo, a.id, BUSINESS_REVIEWER, "business-user");
    assertions.push(a.id);
  }
  return { story: story.id, assertions };
}

/** An approved epic and an approved sprint scope that derives from it. */
export async function sprintFor(repo: Repo) {
  const epic = await repo.create({ type: "epic", title: "Epic", owner: RJ.name, actor: RJ });
  await repo.submit(epic.id, RJ);
  await approve(repo, epic.id, BUSINESS_REVIEWER, "business-user");
  const sprint = await repo.create({
    type: "sprint-scope",
    title: "Sprint",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: epic.id }],
    actor: RJ,
  });
  await repo.submit(sprint.id, RJ);
  await approve(repo, sprint.id, RJ.name, "business-user");
  await approve(repo, sprint.id, RJ.name, "developer");
  return { epic: epic.id, sprint: sprint.id };
}
