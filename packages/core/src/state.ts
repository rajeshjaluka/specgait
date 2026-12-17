// Replays each artifact's history into its current state (DS-002 section 1: state is computed, never stored).
import type { StoredArtifact } from "./storage.ts";
import type { ArtifactStatus, HistoryEntry, LinkType } from "./types.ts";

export interface VersionState {
  number: number;
  status: ArtifactStatus;
}

export interface ArtifactState {
  id: string;
  type: string;
  title: string;
  owner: string;
  stored: StoredArtifact;
  versions: VersionState[];
  /** Outgoing links, stored on this (the dependent) artifact's history. */
  links: { type: LinkType; target: string }[];
}

export function latest(state: ArtifactState): VersionState {
  const last = state.versions.at(-1);
  if (!last) throw new Error(`${state.id} has no versions`);
  return last;
}

function setStatus(state: ArtifactState, version: number | undefined, status: ArtifactStatus): void {
  const target = state.versions.find((v) => v.number === version);
  if (target) target.status = status;
}

/** Applies one history entry to the state. Rules come from the status lifecycle (BA-001-003-002). */
export function apply(state: ArtifactState, entry: HistoryEntry): void {
  switch (entry.action) {
    case "created":
    case "saved":
      if (entry.version !== undefined && !state.versions.some((v) => v.number === entry.version)) {
        state.versions.push({ number: entry.version, status: "draft" });
      }
      break;
    case "linked":
      if (entry.link && entry.target && !state.links.some((l) => l.type === entry.link && l.target === entry.target)) {
        state.links.push({ type: entry.link, target: entry.target });
      }
      break;
    case "unlinked":
      state.links = state.links.filter((l) => !(l.type === entry.link && l.target === entry.target));
      break;
    case "submitted":
      setStatus(state, entry.version, "proposed");
      break;
    case "reactivated":
      setStatus(state, entry.version, "draft");
      break;
    // A review vote changes the status only when it completed the quorum (DS-005 v3, ST-001-004).
    case "approved":
      if (entry.quorum_met === true && entry.version !== undefined) becomeBaseline(state, entry.version);
      break;
    case "returned":
      if (entry.quorum_met === true) setStatus(state, entry.version, "draft");
      break;
    case "parked":
      if (entry.quorum_met === true) setStatus(state, entry.version, "parked");
      break;
    case "marked_stale":
      setStatus(state, entry.version, "stale");
      break;
    case "confirmed":
      if (entry.quorum_met === true) setStatus(state, entry.version, "approved");
      break;
    case "superseded":
      setStatus(state, entry.version, "superseded");
      break;
    // merged, feedback_addressed and reason_recorded change no status.
  }
}

/**
 * A version becomes the approved baseline: the previous approved or stale version of the same artifact
 * becomes superseded (BA-001-003-004).
 */
export function becomeBaseline(state: ArtifactState, version: number): void {
  for (const v of state.versions) {
    if (v.number !== version && (v.status === "approved" || v.status === "stale")) v.status = "superseded";
  }
  setStatus(state, version, "approved");
}

export function replay(stored: StoredArtifact): ArtifactState {
  const head = stored.versions.at(-1)?.header ?? stored.versions[0]?.header;
  const state: ArtifactState = {
    id: stored.id,
    type: head?.type ?? "",
    title: head?.title ?? "",
    owner: head?.owner ?? "",
    stored,
    versions: [],
    links: [],
  };
  for (const entry of stored.entries) apply(state, entry);
  return state;
}
