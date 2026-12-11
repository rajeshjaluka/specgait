// Approval groups, read from the yaml block under "Approval groups" in FND-003 (DS-002 section 2).
import { parseYaml } from "./safe-yaml.ts";
import type { ArtifactState } from "./state.ts";
import { SpecGaitError } from "./types.ts";

export interface Member {
  name: string;
  role: string;
}

export interface Group {
  name: string;
  members: Member[];
  quorum: number | string;
  scope: "overall" | "per_role";
}

export const GROUPS_ARTIFACT = "FND-003";

/** Distinct people in the group, or in one role of it. */
export function people(group: Group, role?: string): string[] {
  return [...new Set(group.members.filter((m) => role === undefined || m.role === role).map((m) => m.name))];
}

export function roles(group: Group): string[] {
  return [...new Set(group.members.map((m) => m.role))];
}

/** How many approvals a quorum needs out of size people; a percentage rounds up (OQ-003). */
export function needed(quorum: number | string, size: number): number {
  if (typeof quorum === "number") return quorum;
  return Math.ceil((Number(quorum.replace("%", "")) * size) / 100);
}

export function policy(group: Group): string {
  return `${group.quorum}, ${group.scope}`;
}

function validateQuorum(group: Group): void {
  const sizes = group.scope === "per_role" ? roles(group).map((r) => people(group, r).length) : [people(group).length];
  const smallest = Math.min(...sizes);
  const q = group.quorum;
  const fail = (why: string) => {
    throw new SpecGaitError("quorum_invalid", `Group ${group.name}: ${why}`, [
      { path: `groups.${group.name}.quorum`, rule: why },
    ]);
  };
  if (typeof q === "number") {
    if (!Number.isInteger(q) || q <= 0) fail("quorum must be a whole number greater than zero");
    if (q > smallest) fail(`quorum ${q} is larger than the group (${smallest})`);
  } else {
    const match = /^(\d+)%$/.exec(q);
    const percent = Number(match?.[1]);
    if (!match || percent < 1 || percent > 100) fail("a percentage quorum must be from 1% to 100%");
  }
}

function parseMember(text: string): Member {
  const match = /^\s*([A-Za-z0-9-]+)\s*\(([a-z-]+)\)\s*$/.exec(text);
  if (!match)
    throw new SpecGaitError("invalid_field", `Member "${text}" must be "name (role)"`, [
      { path: "members", rule: "name (role)" },
    ]);
  return { name: match[1] as string, role: match[2] as string };
}

/** Reads groups from the given FND-003 version content. */
export function parseGroups(content: string): Map<string, Group> {
  const section = content.split(/^## Approval groups\s*$/m)[1] ?? "";
  const block = /```yaml\n([\s\S]*?)\n```/.exec(section)?.[1];
  const groups = new Map<string, Group>();
  if (!block) return groups;
  const raw = parseYaml(block, `${GROUPS_ARTIFACT} approval groups`) as {
    groups?: Record<string, { members?: string[]; quorum?: number | string; quorum_scope?: string }>;
  };
  for (const [name, g] of Object.entries(raw.groups ?? {})) {
    const group: Group = {
      name,
      members: (g.members ?? []).map(parseMember),
      quorum: g.quorum ?? 1,
      scope: g.quorum_scope === "per_role" ? "per_role" : "overall",
    };
    validateQuorum(group);
    groups.set(name, group);
  }
  return groups;
}

/** Groups from the newest approved (or stale) FND-003 version, else its newest version. */
export function loadGroups(artifacts: Map<string, ArtifactState>): Map<string, Group> {
  const fnd = artifacts.get(GROUPS_ARTIFACT);
  if (!fnd) return new Map();
  const approved =
    [...fnd.versions].reverse().find((v) => v.status === "approved" || v.status === "stale") ?? fnd.versions.at(-1);
  const stored = fnd.stored.versions.find((v) => v.number === approved?.number);
  return parseGroups(stored?.content ?? "");
}
