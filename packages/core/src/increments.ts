// Increments and their stacks (DS-008 §3, ADR-007). A stack is a straight line of increments joined by follows
// links; "part n of m" is worked out by walking it and is never stored.
import type { Snapshot } from "./repo.ts";
import { type ArtifactState, latest } from "./state.ts";
import { SpecGaitError } from "./types.ts";

/** An increment is open until it is approved (merged), superseded or parked. */
export function isOpen(state: ArtifactState): boolean {
  return state.type === "increment" && ["draft", "proposed", "stale"].includes(latest(state).status);
}

const followsOf = (state: ArtifactState) => state.links.find((l) => l.type === "follows")?.target;

/** The increment that follows id, if any (at most one, ADR-007). */
export function follower(snap: Snapshot, id: string): string | undefined {
  for (const other of snap.artifacts.values())
    if (other.type === "increment" && followsOf(other) === id) return other.id;
  return undefined;
}

/** The whole stack that id belongs to, from part 1 to the last part. */
export function stackOf(snap: Snapshot, id: string): string[] {
  let first = id;
  const seen = new Set([id]);
  for (let up = followsOf(snap.get(first)); up && !seen.has(up); up = followsOf(snap.get(first))) {
    seen.add(up);
    first = up;
  }
  const chain = [first];
  for (let next = follower(snap, first); next && !chain.includes(next); next = follower(snap, next)) chain.push(next);
  return chain;
}

/** Refuses a follows link that would give an increment a second follower (a stack is one straight line). */
export function requireFreeTail(snap: Snapshot, target: string): void {
  const taken = follower(snap, target);
  if (taken)
    throw new SpecGaitError("link_not_allowed", `${taken} already follows ${target}; a stack is one straight line`, [
      {
        path: "follows",
        rule: "at most one increment follows an increment",
        allowed: [stackOf(snap, target).at(-1) ?? target],
      },
    ]);
}

/** The open increment that implements item, if any. */
export function openIncrementFor(snap: Snapshot, item: string): string | undefined {
  for (const state of snap.artifacts.values())
    if (isOpen(state) && state.links.some((l) => l.type === "implements" && l.target === item)) return state.id;
  return undefined;
}

/** True when an approved (merged) increment implements item. */
export function implementedByMerged(snap: Snapshot, item: string): boolean {
  for (const state of snap.artifacts.values())
    if (
      state.type === "increment" &&
      latest(state).status === "approved" &&
      state.links.some((l) => l.type === "implements" && l.target === item)
    )
      return true;
  return false;
}

/** The branch an increment was created for, as recorded in its content. */
export function branchOf(content: string): string | undefined {
  return /^Branch: `([^`]+)`$/m.exec(content)?.[1];
}

/** An increment counts as delivered when it and every other part of its stack are approved (merged). */
export function stackDelivered(snap: Snapshot, id: string): boolean {
  const state = snap.get(id);
  if (state.type !== "increment") return latest(state).status === "approved";
  return stackOf(snap, id).every((part) => latest(snap.get(part)).status === "approved");
}
