// The append-only, hash-chained history (ST-001-007) and the git merge driver for it (ADR-002).
import { sha256 } from "./hash.ts";
import { SpecGaitError } from "./types.ts";

const lines = (text: string) => text.split("\n").filter((l) => l.length > 0);

interface Parsed {
  action?: string;
  prev?: string | null;
  parents?: string[];
  fork?: string | null;
}

function parse(line: string): Parsed {
  try {
    return JSON.parse(line) as Parsed;
  } catch {
    return {};
  }
}

/**
 * Checks the hash chain. Each line's prev is the hash of the line before it, except the first line of a
 * branch segment merged in by the merge driver, whose prev is the fork point named by a later merged entry.
 * Returns the 1-based number of the first broken line, or undefined if the chain holds.
 */
export function brokenLine(text: string): number | undefined {
  const all = lines(text);
  const parsed = all.map(parse);
  for (let i = 0; i < all.length; i++) {
    const entry = parsed[i];
    if (entry?.action === "merged") {
      // Both parents must be lines that are still in the file before the merge (a deleted branch line breaks this).
      const earlier = new Set(all.slice(0, i).map((l) => sha256(l)));
      if (!(entry.parents ?? []).every((p) => earlier.has(p))) return i + 1;
    }
    const prev = entry?.prev;
    const expected = i === 0 ? null : sha256(all[i - 1] as string);
    if (prev === expected) continue;
    const before = i === 0 ? null : expected;
    const closedByMerge = parsed
      .slice(i + 1)
      .some((p) => p.action === "merged" && (p.fork ?? null) === prev && p.parents?.[0] === before);
    if (!closedByMerge) return i + 1;
  }
  return undefined;
}

/** True when after is before with lines only added at the end (DS-004 T-2). */
export function appendOnly(before: string, after: string): boolean {
  const a = lines(before);
  const b = lines(after);
  return a.length <= b.length && a.every((line, i) => b[i] === line);
}

// Actions that change a version's status or content: both branches doing these to one artifact is a conflict.
const DECISIONS = new Set([
  "created",
  "saved",
  "submitted",
  "approved",
  "returned",
  "parked",
  "reactivated",
  "confirmed",
  "superseded",
]);

/**
 * Merges two histories that grew from the same base (ADR-002): the shared base, our new lines, their new lines
 * unchanged, then a merged entry naming both parents and the fork. Refuses with merge_conflict when both sides
 * changed the artifact's versions or statuses, or when either side rewrote the base.
 */
export function mergeHistory(base: string, ours: string, theirs: string, actor = "specgait"): string {
  const b = lines(base);
  const o = lines(ours);
  const t = lines(theirs);
  if (!appendOnly(base, ours) || !appendOnly(base, theirs)) {
    throw new SpecGaitError(
      "merge_conflict",
      "A side changed lines that were already recorded; history is append-only",
    );
  }
  const oursNew = o.slice(b.length);
  const theirsNew = t.slice(b.length).filter((line) => !oursNew.includes(line));
  if (theirsNew.length === 0) return `${o.join("\n")}\n`;
  if (oursNew.length === 0) return `${t.join("\n")}\n`;
  const decided = (side: string[]) => side.map(parse).filter((p) => DECISIONS.has(p.action ?? ""));
  const ourDecisions = decided(oursNew);
  const theirDecisions = decided(theirsNew);
  if (ourDecisions.length > 0 && theirDecisions.length > 0) {
    throw new SpecGaitError(
      "merge_conflict",
      `Both branches changed this artifact (${ourDecisions.map((p) => p.action).join(", ")} and ${theirDecisions
        .map((p) => p.action)
        .join(", ")}); a person must resolve it`,
    );
  }
  const merged = [...b, ...oursNew, ...theirsNew];
  const fork = b.length > 0 ? sha256(b.at(-1) as string) : null;
  const entry = {
    seq: merged.length + 1,
    at: new Date().toISOString(),
    actor,
    kind: "user",
    action: "merged",
    parents: [sha256(oursNew.at(-1) as string), sha256(theirsNew.at(-1) as string)],
    ...(fork === null ? {} : { fork }),
    prev: sha256(merged.at(-1) as string),
  };
  return `${[...merged, JSON.stringify(entry)].join("\n")}\n`;
}
