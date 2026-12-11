import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Actor, openRepo, type Repo, SpecGaitError } from "@specgait/core";
import { expect } from "vitest";
import { DEFAULT_GROUPS, type GroupConfig, REPO_ROOT, writeBaseRepo } from "./fixture-writer.ts";

export const RJ: Actor = { name: "rajeshjaluka", kind: "user" };
export const user = (name: string): Actor => ({ name, kind: "user" });
export const agent = (step?: string): Actor => ({
  name: "claude-code",
  kind: "agent",
  agent: "claude-code",
  ...(step ? { step } : {}),
});

export function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "specgait-test-"));
}

/** A copy of a committed fixture under fixtures/, opened as a repository. */
export async function fromFixture(name: string): Promise<Repo> {
  const dir = tempDir();
  cpSync(join(REPO_ROOT, "fixtures", name), dir, { recursive: true });
  return openRepo(dir);
}

/** A repository with only the workflow definition and FND-003. */
export async function emptyRepo(groups: Record<string, GroupConfig> = DEFAULT_GROUPS): Promise<Repo> {
  const dir = tempDir();
  writeBaseRepo(dir, groups);
  return openRepo(dir);
}

/** edit, write the draft, save: what a person does to make a new version. */
export async function saveContent(repo: Repo, id: string, content: string, actor: Actor = RJ) {
  const { draftPath } = await repo.edit(id, actor);
  writeFileSync(draftPath, `${readFileSync(draftPath, "utf8")}\n${content}\n`);
  return repo.save(id, actor);
}

export async function approve(repo: Repo, id: string, name: string, role: string) {
  return repo.decide(id, { outcome: "approve", role, actor: user(name) });
}

/** Creates EP, ST and BA, each approved by rajeshjaluka, and returns their IDs. */
export async function approvedChain(repo: Repo) {
  const epic = await repo.create({ type: "epic", title: "Epic", owner: RJ.name, actor: RJ });
  await repo.submit(epic.id, RJ);
  await approve(repo, epic.id, RJ.name, "business-user");
  const story = await repo.create({
    type: "story",
    title: "Story",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: epic.id }],
    actor: RJ,
  });
  await repo.submit(story.id, RJ);
  await approve(repo, story.id, RJ.name, "business-user");
  const assertion = await repo.create({
    type: "assertion",
    title: "Assertion",
    owner: RJ.name,
    parents: [{ type: "derives_from", id: story.id }],
    content: "Given a thing, when it happens, then it works.",
    actor: RJ,
  });
  await repo.submit(assertion.id, RJ);
  await approve(repo, assertion.id, RJ.name, "business-user");
  return { epic: epic.id, story: story.id, assertion: assertion.id };
}

/** Asserts that the promise is refused with the given error code and returns the error. */
export async function refused(promise: Promise<unknown>, code: string): Promise<SpecGaitError> {
  const error = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error, `expected refusal with ${code}`).toBeInstanceOf(SpecGaitError);
  expect((error as SpecGaitError).code).toBe(code);
  return error as SpecGaitError;
}

export async function statusOf(repo: Repo, id: string, version?: number) {
  return (await repo.show(id, version)).status;
}

/** Runs work and returns the error code it threw, or "none". */
export function codeOf(work: () => unknown): string {
  try {
    work();
    return "none";
  } catch (error) {
    return (error as { code?: string }).code ?? String(error);
  }
}
