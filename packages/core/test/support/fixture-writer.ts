// Writes SpecGait repositories on disk in the DS-002 version 3 format, without using the core library,
// so tests and the committed fixtures do not depend on the code under test.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const START = Date.parse("2026-12-01T09:00:00Z");

export function sha256(text: string): string {
  return `sha256:${createHash("sha256").update(text, "utf8").digest("hex")}`;
}

export interface GroupConfig {
  members: string[]; // "alice (business-user)"
  quorum: number | string; // 2 or "60%"
  quorum_scope: "overall" | "per_role";
}

export type EventInput = Record<string, unknown> & { action: string; actor?: string; kind?: "user" | "agent" };

export interface ArtifactSpec {
  id: string;
  type: string;
  title: string;
  owner: string;
  folder: string; // relative to the repository root
  versions: string[]; // Markdown content of v1, v2, ...
  events: EventInput[];
  draft?: string;
  /** Whole version texts, written as vN.yaml (the workflow definition, ADR-005), instead of versions. */
  yaml?: string[];
}

export function versionFile(spec: ArtifactSpec, version: number): string {
  const content = spec.versions[version - 1] ?? "";
  return `---\nid: ${spec.id}\ntype: ${spec.type}\ntitle: ${spec.title}\nversion: ${version}\nowner: ${spec.owner}\n---\n\n${content}\n`;
}

let clock = 0;

export function writeArtifact(root: string, spec: ArtifactSpec): void {
  const dir = join(root, spec.folder);
  mkdirSync(dir, { recursive: true });
  const hashes: string[] = [];
  spec.versions.forEach((_, index) => {
    const text = versionFile(spec, index + 1);
    writeFileSync(join(dir, `v${index + 1}.md`), text);
    hashes.push(sha256(text));
  });
  spec.yaml?.forEach((text, index) => {
    writeFileSync(join(dir, `v${index + 1}.yaml`), text);
    hashes.push(sha256(text));
  });
  const lines: string[] = [];
  let prev: string | null = null;
  spec.events.forEach((event, index) => {
    const entry: Record<string, unknown> = {
      seq: index + 1,
      at: new Date(START + clock++ * 60_000).toISOString().replace(".000Z", "Z"),
      actor: event.actor ?? spec.owner,
      kind: event.kind ?? "user",
    };
    for (const [key, value] of Object.entries(event)) {
      if (key !== "actor" && key !== "kind") entry[key] = value;
    }
    if ((event.action === "created" || event.action === "saved") && typeof event.version === "number") {
      entry.hash = hashes[event.version - 1];
    }
    entry.prev = prev;
    const line = JSON.stringify(entry);
    lines.push(line);
    prev = sha256(line);
  });
  writeFileSync(join(dir, "history.jsonl"), `${lines.join("\n")}\n`);
  if (spec.draft !== undefined) writeFileSync(join(dir, "draft.md"), spec.draft);
}

/** Events for an artifact that was created, linked, submitted and approved at version 1. */
export function approvedEvents(
  owner: string,
  links: { link: string; target: string }[],
  approval: { role: string; policy: string; membership: string[]; actor?: string },
): EventInput[] {
  return [
    { action: "created", version: 1, actor: owner },
    ...links.map((l) => ({ action: "linked", link: l.link, target: l.target, actor: owner })),
    { action: "submitted", version: 1, actor: owner },
    {
      action: "approved",
      version: 1,
      role: approval.role,
      actor: approval.actor ?? owner,
      quorum_policy: approval.policy,
      membership: approval.membership,
      counted: true,
      quorum_met: true,
    },
  ];
}

export const DEFAULT_GROUPS: Record<string, GroupConfig> = {
  "tech-lead": { members: ["rajeshjaluka (tech-lead)"], quorum: 1, quorum_scope: "overall" },
  "business-user": { members: ["rajeshjaluka (business-user)"], quorum: 1, quorum_scope: "overall" },
  developer: { members: ["rajeshjaluka (developer)"], quorum: 1, quorum_scope: "overall" },
  "business-and-developer": {
    members: ["rajeshjaluka (business-user)", "rajeshjaluka (developer)"],
    quorum: 1,
    quorum_scope: "per_role",
  },
  "release-owner": { members: ["rajeshjaluka (release-owner)"], quorum: 1, quorum_scope: "overall" },
};

function groupsYaml(groups: Record<string, GroupConfig>): string {
  const lines = ["groups:"];
  for (const [name, g] of Object.entries(groups)) {
    const quorum = typeof g.quorum === "number" ? String(g.quorum) : `"${g.quorum}"`;
    lines.push(
      `  ${name}:`,
      `    members: [${g.members.join(", ")}]`,
      `    quorum: ${quorum}`,
      `    quorum_scope: ${g.quorum_scope}`,
    );
  }
  return lines.join("\n");
}

const OWNER = "rajeshjaluka";
const TECH_LEAD = { role: "tech-lead", policy: "1, overall", membership: [OWNER] };
const BUSINESS = { role: "business-user", policy: "1, overall", membership: [OWNER] };
const DEVELOPER = { role: "developer", policy: "1, overall", membership: [OWNER] };

/** WF-001 version 1: the repository's own latest workflow definition (ADR-005). */
function latestWorkflow(): string {
  const dir = join(REPO_ROOT, "workflow/wf-001");
  const newest = Math.max(...readdirSync(dir).map((f) => Number(/^v(\d+)\.yaml$/.exec(f)?.[1] ?? 0)));
  return readFileSync(join(dir, `v${newest}.yaml`), "utf8");
}

export function writeWorkflow(root: string): void {
  const before = clock;
  writeArtifact(root, {
    id: "WF-001",
    type: "workflow",
    title: "Software engineering workflow",
    owner: OWNER,
    folder: "workflow/wf-001",
    versions: [],
    yaml: [latestWorkflow().replace(/^version: \d+$/m, "version: 1")],
    events: approvedEvents(OWNER, [], TECH_LEAD),
  });
  clock = before; // other fixtures keep the timestamps they had before WF-001 existed
}

/** An empty repository: the real workflow definition plus FND-003 with the given approval groups. */
export function writeBaseRepo(root: string, groups: Record<string, GroupConfig> = DEFAULT_GROUPS): void {
  clock = 0;
  writeWorkflow(root);
  writeArtifact(root, {
    id: "FND-003",
    type: "foundation",
    title: "Gates and approval groups",
    owner: OWNER,
    folder: "foundation/fnd-003",
    versions: [
      `# FND-003 Gates and approval groups\n\n## Approval groups\n\n\`\`\`yaml\n${groupsYaml(groups)}\n\`\`\``,
    ],
    events: approvedEvents(OWNER, [], TECH_LEAD),
  });
}

export const GRAPH = {
  foundation: "FND-001",
  epic: "EP-001",
  story: "ST-001-001",
  assertion: "BA-001-001-001",
  test: "EV-001",
  adr: "ADR-001",
  increment: "INC-001",
} as const;

/**
 * The EV-001 to EV-004 and EV-011 to EV-013 graph, every artifact approved.
 * Links point from the dependent artifact to the one it depends on.
 */
export function writeGraphBasic(root: string): void {
  writeBaseRepo(root);
  const g = GRAPH;
  const items: [string, string, string, string, { link: string; target: string }[], typeof BUSINESS][] = [
    [g.foundation, "foundation", "Project constitution", "foundation/fnd-001", [], TECH_LEAD],
    [g.epic, "epic", "Fixture epic", "epics/ep-001", [], BUSINESS],
    [
      g.story,
      "story",
      "Fixture story",
      "epics/ep-001/stories/st-001-001",
      [{ link: "derives_from", target: g.epic }],
      BUSINESS,
    ],
    [
      g.assertion,
      "assertion",
      "Fixture assertion",
      "epics/ep-001/assertions/ba-001-001-001",
      [{ link: "derives_from", target: g.story }],
      BUSINESS,
    ],
    [
      g.test,
      "eval",
      "Fixture test",
      "epics/ep-001/evals/ev-001",
      [
        { link: "derives_from", target: g.assertion },
        { link: "verifies", target: g.assertion },
      ],
      DEVELOPER,
    ],
    [g.adr, "adr", "Fixture decision", "adrs/adr-001", [{ link: "derives_from", target: g.assertion }], DEVELOPER],
    [
      g.increment,
      "increment",
      "Fixture increment",
      "increments/inc-001",
      [
        { link: "derives_from", target: g.story },
        { link: "implements", target: g.assertion },
        { link: "governed_by", target: g.foundation },
      ],
      DEVELOPER,
    ],
  ];
  for (const [id, type, title, folder, links, approval] of items) {
    writeArtifact(root, {
      id,
      type,
      title,
      owner: OWNER,
      folder,
      versions: [`# ${id} ${title}`],
      events: approvedEvents(OWNER, links, approval),
    });
  }
}

/**
 * EP-001 and ST-001-001 approved, and BA-001-001-001 proposed at version 1 and owned by `owner`.
 * `businessUsers` replaces the business-user group, which gates assertions.
 */
export function writeProposedAssertion(root: string, businessUsers: GroupConfig, owner = OWNER): void {
  writeBaseRepo(root, { ...DEFAULT_GROUPS, "business-user": businessUsers });
  writeArtifact(root, {
    id: "EP-001",
    type: "epic",
    title: "Fixture epic",
    owner: OWNER,
    folder: "epics/ep-001",
    versions: ["# EP-001 Fixture epic"],
    events: approvedEvents(OWNER, [], { ...BUSINESS, actor: "rajeshjaluka" }),
  });
  writeArtifact(root, {
    id: "ST-001-001",
    type: "story",
    title: "Fixture story",
    owner: OWNER,
    folder: "epics/ep-001/stories/st-001-001",
    versions: ["# ST-001-001 Fixture story"],
    events: approvedEvents(OWNER, [{ link: "derives_from", target: "EP-001" }], BUSINESS),
  });
  writeArtifact(root, {
    id: "BA-001-001-001",
    type: "assertion",
    title: "Fixture assertion",
    owner,
    folder: "epics/ep-001/assertions/ba-001-001-001",
    versions: ["Given a fixture, when it is used, then it behaves."],
    events: [
      { action: "created", version: 1, actor: owner },
      { action: "linked", link: "derives_from", target: "ST-001-001", actor: owner },
      { action: "submitted", version: 1, actor: owner },
    ],
  });
}

export function group(
  members: string[],
  quorum: number | string,
  scope: "overall" | "per_role" = "overall",
): GroupConfig {
  return { members, quorum, quorum_scope: scope };
}

/** Every committed fixture under fixtures/, by name. Each eval names the fixture it starts from. */
export const FIXTURES: Record<string, { evals: string[]; write: (root: string) => void }> = {
  "graph-basic": {
    evals: ["EV-001", "EV-002", "EV-003", "EV-004", "EV-011", "EV-012", "EV-013"],
    write: writeGraphBasic,
  },
  "quorum-60-percent-of-5": {
    evals: ["EV-005"],
    write: (r) =>
      writeProposedAssertion(
        r,
        group(
          [
            "ann (business-user)",
            "ben (business-user)",
            "cy (business-user)",
            "dee (business-user)",
            "eve (business-user)",
          ],
          "60%",
        ),
        "rajeshjaluka",
      ),
  },
  "quorum-50-percent-of-4": {
    evals: ["EV-006"],
    write: (r) =>
      writeProposedAssertion(
        r,
        group(["ann (business-user)", "ben (business-user)", "cy (business-user)", "dee (business-user)"], "50%"),
      ),
  },
  "quorum-50-percent-of-3": {
    evals: ["EV-007"],
    write: (r) =>
      writeProposedAssertion(r, group(["ann (business-user)", "ben (business-user)", "cy (business-user)"], "50%")),
  },
  "per-role-2-developers-2-business-users": {
    evals: ["EV-008"],
    write: (r) =>
      writeProposedAssertion(
        r,
        group(["dan (developer)", "dora (developer)", "bea (business-user)", "bo (business-user)"], "50%", "per_role"),
      ),
  },
  "quorum-larger-than-group": {
    evals: ["EV-009"],
    write: (r) => writeProposedAssertion(r, group(["ann (business-user)", "ben (business-user)"], 3)),
  },
  "single-member": {
    evals: ["EV-010", "EV-016"],
    write: (r) => writeProposedAssertion(r, group(["rajeshjaluka (business-user)"], 1)),
  },
  "returns-3-members-quorum-2": {
    evals: ["EV-014"],
    write: (r) =>
      writeProposedAssertion(r, group(["ann (business-user)", "ben (business-user)", "cy (business-user)"], 2)),
  },
  "owner-in-group-of-2": {
    evals: ["EV-015"],
    write: (r) => writeProposedAssertion(r, group(["ann (business-user)", "ben (business-user)"], 1), "ann"),
  },
  "owner-alone": {
    evals: ["EV-015"],
    write: (r) => writeProposedAssertion(r, group(["ann (business-user)"], 1), "ann"),
  },
};
