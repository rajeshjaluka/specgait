// Review votes and quorum (ST-001-004). The tally is recomputed only when a vote is recorded, never on load
// (DS-005 v3): the vote that completes the quorum carries quorum_met, and replay applies only that mark.
import { type Group, needed, people, roles } from "./groups.ts";
import type { HistoryEntry, Outcome } from "./types.ts";

export const VOTE_ACTION: Record<Outcome, "approved" | "returned" | "parked"> = {
  approve: "approved",
  return: "returned",
  park: "parked",
};

export interface Vote {
  actor: string;
  role: string;
  action: string;
  counted: boolean;
}

/** The owner's own vote counts only in a group of one person (BA-001-004-009, OQ-004). */
export function counts(group: Group, owner: string, voter: string): boolean {
  return voter !== owner || people(group).length <= 1;
}

const VOTES = new Set(["approved", "returned", "parked", "confirmed"]);

/**
 * Votes on this version since the current review round opened (it was submitted, or marked stale for a
 * confirmation): each member's latest vote in a role replaces their earlier one in that role. A person who holds
 * two roles of a per-role group votes once in each (FND-003; APR-026 and APR-027 are one person's two votes).
 */
export function currentVotes(entries: HistoryEntry[], version: number, next: Vote): Vote[] {
  let start = 0;
  entries.forEach((e, i) => {
    if ((e.action === "submitted" || e.action === "marked_stale") && e.version === version) start = i + 1;
  });
  const latest = new Map<string, Vote>();
  for (const e of entries.slice(start)) {
    if (e.version !== version || !VOTES.has(e.action)) continue;
    latest.set(`${e.actor}\u0000${e.role ?? ""}`, {
      actor: e.actor,
      role: e.role ?? "",
      action: e.action,
      counted: e.counted !== false,
    });
  }
  latest.set(`${next.actor}\u0000${next.role}`, next);
  return [...latest.values()];
}

/** Whether the votes for action reach the group's quorum, and which roles are short under a per-role quorum. */
export function tally(group: Group, votes: Vote[], action: string): { met: boolean; shortRoles: string[] } {
  const voters = (role?: string) =>
    new Set(
      votes
        .filter((v) => v.action === action && v.counted && (role === undefined || v.role === role))
        .map((v) => v.actor),
    ).size;
  if (group.scope === "overall") {
    return { met: voters() >= needed(group.quorum, people(group).length), shortRoles: [] };
  }
  const shortRoles = roles(group).filter((role) => voters(role) < needed(group.quorum, people(group, role).length));
  return { met: shortRoles.length === 0, shortRoles };
}
