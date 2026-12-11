// SpecGait core library: the DS-002 section 6 API.
import { FileRepo } from "./repo.ts";
import type { Repo } from "./types.ts";

export * from "./types.ts";

/** Loads and checks every artifact under path (ADR-004). */
export async function openRepo(path: string): Promise<Repo> {
  const repo = new FileRepo(path);
  repo.load();
  return repo;
}

export { appendOnly, mergeHistory } from "./history.ts";
