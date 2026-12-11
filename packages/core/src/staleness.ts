// Staleness (ST-001-005): when a new version of A becomes the approved baseline, every approved artifact
// that depends on A through a link that spreads staleness (DS-002, OQ-005) is marked stale, transitively.

import type { Snapshot } from "./repo.ts";
import { latest } from "./state.ts";
import type { StaleMark } from "./types.ts";

/**
 * The marks a new baseline of source would make, nearest first. A dependent is reached only through
 * links whose type spreads staleness (never supersedes or caused_by). Approved dependents are marked;
 * already stale ones are passed through unmarked; drafts, proposed, parked and superseded ones stop the walk,
 * because their own baseline did not build on the old version.
 */
export function staleMarks(snap: Snapshot, source: string): StaleMark[] {
  const dependents = new Map<string, string[]>();
  for (const artifact of snap.artifacts.values()) {
    for (const link of artifact.links) {
      if (!snap.workflow.spreadsStaleness(link.type)) continue;
      const list = dependents.get(link.target) ?? [];
      if (!list.includes(artifact.id)) list.push(artifact.id);
      dependents.set(link.target, list);
    }
  }
  const marks: StaleMark[] = [];
  const seen = new Set([source]);
  let frontier: string[][] = [[source]];
  while (frontier.length > 0) {
    const next: string[][] = [];
    for (const path of frontier) {
      for (const id of [...(dependents.get(path.at(-1) as string) ?? [])].sort()) {
        if (seen.has(id)) continue;
        seen.add(id);
        const state = snap.artifacts.get(id);
        if (!state || state.versions.length === 0) continue;
        const current = latest(state);
        const reached = [...path, id];
        if (current.status === "approved") {
          marks.push({ id, version: current.number, cause: source, path: reached });
        } else if (current.status !== "stale") {
          continue;
        }
        next.push(reached);
      }
    }
    frontier = next;
  }
  return marks;
}
