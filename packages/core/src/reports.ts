// Trace, coverage and readiness (ST-001-006). All read-only: computed from one snapshot.

import { stackDelivered } from "./increments.ts";
import type { Snapshot } from "./repo.ts";
import { latest } from "./state.ts";
import type { AssertionCoverage, CoverageResult, LinkType, ReadinessResult, TraceResult, TraceStep } from "./types.ts";

// Links that put an artifact inside an epic's scope: it derives from, verifies or implements something in it.
const SCOPE_LINKS: ReadonlySet<LinkType> = new Set(["derives_from", "verifies", "implements"]);

/** Incoming links: for each target, who links to it and how. */
function incoming(snap: Snapshot): Map<string, { from: string; type: LinkType }[]> {
  const index = new Map<string, { from: string; type: LinkType }[]>();
  for (const artifact of snap.artifacts.values()) {
    for (const link of artifact.links) {
      const list = index.get(link.target) ?? [];
      list.push({ from: artifact.id, type: link.type });
      index.set(link.target, list);
    }
  }
  for (const list of index.values()) list.sort((a, b) => a.from.localeCompare(b.from) || a.type.localeCompare(b.type));
  return index;
}

/**
 * Up: every chain from id to a root (an artifact with no outgoing links), with the link type on each step
 * (BA-001-006-001). Down: every artifact that depends on id, directly or indirectly, each once with the
 * shortest chain that reaches it (BA-001-006-002), so the result stays small on large graphs.
 */
export function trace(snap: Snapshot, id: string, direction: "up" | "down"): TraceResult {
  snap.get(id);
  const chains: TraceStep[][] = [];
  if (direction === "up") {
    const walk = (path: TraceStep[]) => {
      const here = snap.artifacts.get(path.at(-1)?.id as string);
      const links = [...(here?.links ?? [])].sort(
        (a, b) => a.target.localeCompare(b.target) || a.type.localeCompare(b.type),
      );
      const next = links.filter((l) => snap.artifacts.has(l.target) && !path.some((s) => s.id === l.target));
      if (next.length === 0) {
        chains.push(path);
        return;
      }
      for (const l of next) walk([...path, { id: l.target, link: l.type }]);
    };
    walk([{ id, link: null }]);
    return { direction, chains };
  }
  const index = incoming(snap);
  const seen = new Set([id]);
  let frontier: TraceStep[][] = [[{ id, link: null }]];
  while (frontier.length > 0) {
    const next: TraceStep[][] = [];
    for (const path of frontier) {
      const below = (index.get(path.at(-1)?.id as string) ?? []).filter((l) => !seen.has(l.from));
      if (below.length === 0 && path.length > 1) chains.push(path);
      for (const l of below) {
        if (seen.has(l.from)) continue;
        seen.add(l.from);
        next.push([...path, { id: l.from, link: l.type }]);
      }
    }
    frontier = next;
  }
  if (chains.length === 0) chains.push([{ id, link: null }]);
  return { direction, chains };
}

/** The epics and everything that derives from, verifies or implements something already in scope. */
function scope(snap: Snapshot, epicIds: string[]): string[] {
  const index = incoming(snap);
  const inScope = new Set<string>();
  const queue = epicIds.map((id) => snap.get(id).id);
  while (queue.length > 0) {
    const id = queue.shift() as string;
    if (inScope.has(id)) continue;
    inScope.add(id);
    for (const l of index.get(id) ?? []) if (SCOPE_LINKS.has(l.type) && !inScope.has(l.from)) queue.push(l.from);
  }
  return [...inScope].sort();
}

function assertionCoverage(snap: Snapshot, id: string, index: ReturnType<typeof incoming>): AssertionCoverage {
  const by = (type: LinkType) =>
    [...new Set((index.get(id) ?? []).filter((l) => l.type === type).map((l) => l.from))]
      .filter((from) => latest(snap.get(from)).status !== "parked")
      .sort();
  const verifiedBy = by("verifies");
  // An increment implements an assertion directly or through the story it derives from (ADR-007).
  const stories = snap
    .get(id)
    .links.filter((l) => l.type === "derives_from")
    .map((l) => l.target);
  const implementedBy = [
    ...new Set([
      ...by("implements"),
      ...stories.flatMap((story) =>
        (index.get(story) ?? [])
          .filter((l) => l.type === "implements" && latest(snap.get(l.from)).status !== "parked")
          .map((l) => l.from),
      ),
    ]),
  ].sort();
  // Implemented only once an implementing increment is merged together with every part of its stack
  // (BA-003-004-006).
  const delivered = implementedBy.some((inc) => stackDelivered(snap, inc));
  return { id, verifiedBy, implementedBy, gap: verifiedBy.length === 0, notImplemented: !delivered };
}

/** For each epic, its assertions with what verifies and implements them (BA-001-006-003). */
export function coverage(snap: Snapshot, epicIds: string[]): CoverageResult {
  const index = incoming(snap);
  return {
    epics: epicIds.map((epic) => ({
      epic,
      assertions: scope(snap, [epic])
        .filter((id) => snap.get(id).type === "assertion")
        .map((id) => assertionCoverage(snap, id, index)),
    })),
  };
}

/**
 * Ready only when nothing in scope is stale or not yet approved and every assertion is verified
 * (BA-001-006-004). Parked artifacts are listed apart and never block.
 */
export function readiness(snap: Snapshot, epicIds: string[]): ReadinessResult {
  const index = incoming(snap);
  const stale: string[] = [];
  const notApproved: string[] = [];
  const unverified: string[] = [];
  const parked: string[] = [];
  for (const id of scope(snap, epicIds)) {
    const state = snap.get(id);
    const status = latest(state).status;
    if (status === "parked") {
      parked.push(id);
      continue;
    }
    if (status === "stale") stale.push(id);
    else if (status !== "approved") notApproved.push(id);
    if (state.type === "assertion" && assertionCoverage(snap, id, index).gap) unverified.push(id);
  }
  return {
    ready: stale.length === 0 && notApproved.length === 0 && unverified.length === 0,
    stale,
    notApproved,
    unverified,
    parked,
  };
}
