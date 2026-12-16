// SpecGait core library: the DS-002 section 6 API.
import { GitCli } from "./git.ts";
import { FileRepo } from "./repo.ts";
import type { Repo } from "./types.ts";

export * from "./types.ts";

/** Loads and checks every artifact under path (ADR-004). */
export async function openRepo(path: string): Promise<Repo> {
  const repo = new FileRepo(path);
  repo.load();
  return repo;
}

/** Refuses with not_a_git_repository or git_too_old (ADR-006). */
export async function requireGitRepository(path: string): Promise<void> {
  await GitCli.open(path);
}

export { appendOnly, mergeHistory } from "./history.ts";
