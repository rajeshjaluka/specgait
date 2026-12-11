// The status lifecycle (ST-001-003, BA-001-003-002): the only transitions a version may make.
import type { ArtifactStatus } from "./types.ts";
import { SpecGaitError } from "./types.ts";

/** From each status, the statuses it may move to (OQ-001 adds return, park from draft, and reactivate). */
export const TRANSITIONS: Readonly<Record<ArtifactStatus, readonly ArtifactStatus[]>> = {
  draft: ["proposed", "parked"],
  proposed: ["approved", "draft", "parked"],
  approved: ["stale", "superseded"],
  stale: ["approved", "superseded"],
  superseded: [],
  parked: ["draft"],
};

export function transitionAllowed(from: ArtifactStatus, to: ArtifactStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Refuses a move outside the allowed set. Nothing is written, so the status stays as it was. */
export function requireTransition(id: string, version: number, from: ArtifactStatus, to: ArtifactStatus): void {
  if (transitionAllowed(from, to)) return;
  const allowed = TRANSITIONS[from];
  throw new SpecGaitError(
    "transition_not_allowed",
    `${id}@${version} is ${from} and cannot become ${to}; from ${from} it can become ${allowed.length > 0 ? allowed.join(" or ") : "nothing"}`,
    [{ path: "status", rule: `from ${from}`, allowed: [...allowed] }],
  );
}
