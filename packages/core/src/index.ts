// SpecGait core library: the DS-002 section 6 API.
import { FileRepo } from "./repo.ts";
import { notImplemented, type Repo } from "./types.ts";

export * from "./types.ts";

/** Loads and checks every artifact under path (ADR-004). */
export async function openRepo(path: string): Promise<Repo> {
  const repo = new FileRepo(path);
  repo.load();
  return repo;
}

/** Git merge driver for history.jsonl (ADR-002). Returns the merged file content. */
export function mergeHistory(base: string, ours: string, theirs: string): string {
  notImplemented(`mergeHistory(${base.length}, ${ours.length}, ${theirs.length})`);
}

/** True when after is before with lines only added at the end (DS-004 T-2, used by CI against main). */
export function appendOnly(before: string, after: string): boolean {
  notImplemented(`appendOnly(${before.length}, ${after.length})`);
}
