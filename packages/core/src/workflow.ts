import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { parseYaml } from "./safe-yaml.ts";
import { validate } from "./schema.ts";
import { replay } from "./state.ts";
import { loadOneFolder } from "./storage.ts";
import { type Grouping, type LinkType, SpecGaitError } from "./types.ts";

export interface TypeDefinition {
  name: string;
  prefix: string;
  id_levels: 1 | 2 | 3;
  numbered_within?: string;
  /** A fixed group, or the gate of what the artifact affects (an issue, ADR-007). */
  gate: { phase: string; group: string } | { phase: string; from: "affects" };
  folder?: string;
}

interface RawWorkflow {
  name: string;
  types: Record<string, Omit<TypeDefinition, "name">>;
  links: Partial<Record<LinkType, { spreads_staleness: boolean; allowed: { from: string; to: string[] }[] }>>;
  root_types: string[];
  settings?: {
    increments?: { default?: Grouping; max_changed_lines?: number; exclude?: string[] };
    tests?: TestSettings;
  };
}

/** How SpecGait runs a test tool or an agent, from the approved WF-001 version only (OQ-026 Q4 and Q5). */
export interface TestSettings {
  run?: { command: string[]; report: string };
  agent?: { command: string[]; report: string; name: string };
}

export const GROUPINGS: Grouping[] = ["story", "epic", "assertion", "custom"];

/** With no settings block: one story per increment, 400 lines, lock files and generated paths excluded (DS-008 §1). */
export const DEFAULT_SETTINGS = {
  default: "story" as Grouping,
  maxChangedLines: 400,
  exclude: ["pnpm-lock.yaml", "package-lock.json", "yarn.lock", "linguist-generated"],
};

/** Refuses a bad settings value with invalid_setting, naming what is allowed (BA-003-002-003, EV-038). */
export function checkSettings(raw: unknown, where: string): void {
  const increments = (raw as RawWorkflow | undefined)?.settings?.increments as Record<string, unknown> | undefined;
  if (increments === undefined || increments === null) return;
  const fail = (path: string, message: string, rule: string, allowed?: string[]) => {
    throw new SpecGaitError("invalid_setting", `${where}: ${message}`, [
      { path: `settings.increments.${path}`, rule, ...(allowed ? { allowed } : {}) },
    ]);
  };
  const grouping = increments.default;
  if (grouping !== undefined && !GROUPINGS.includes(grouping as Grouping))
    fail("default", `default must be one of ${GROUPINGS.join(", ")}`, "one of", [...GROUPINGS]);
  const budget = increments.max_changed_lines;
  if (budget !== undefined && !(typeof budget === "number" && Number.isInteger(budget) && budget > 0))
    fail("max_changed_lines", "max_changed_lines must be a whole number above zero", "whole number above zero");
  const exclude = increments.exclude;
  if (exclude !== undefined && !(Array.isArray(exclude) && exclude.every((e) => typeof e === "string" && e.trim())))
    fail("exclude", "exclude must be a list of paths or patterns", "list of strings");
}

/** Parses and checks a workflow document: settings first, so a bad setting is named (EV-038), then the schema. */
export function parseWorkflow(text: string, where: string): RawWorkflow {
  const raw = parseYaml(text, where);
  checkSettings(raw, where);
  validate("Workflow", raw, where);
  return raw as RawWorkflow;
}

export const LINK_TYPES: LinkType[] = [
  "derives_from",
  "verifies",
  "implements",
  "supersedes",
  "caused_by",
  "governed_by",
  "follows",
  "affects",
  "shares_cause",
];

/** The workflow definition in workflow/*.yaml (DS-002 section 2), validated against the Workflow schema. */
export class Workflow {
  readonly name: string;
  /** The WF artifact and the approved version this definition was read from (ADR-005). */
  source?: { id: string; version: number };
  private readonly types = new Map<string, TypeDefinition>();
  private readonly byPrefix = new Map<string, TypeDefinition>();
  private readonly raw: RawWorkflow;

  constructor(raw: RawWorkflow) {
    this.raw = raw;
    this.name = raw.name;
    for (const [name, definition] of Object.entries(raw.types)) {
      const type = { name, ...definition };
      this.types.set(name, type);
      this.byPrefix.set(type.prefix, type);
    }
  }

  /**
   * Reads the latest approved version of the lowest-numbered WF artifact in workflow/ (ADR-005). A proposed or
   * draft version has no effect (T-14).
   */
  static load(repoPath: string): Workflow {
    const dir = join(repoPath, "workflow");
    let folders: string[];
    try {
      folders = readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isDirectory() && /^wf-\d+$/.test(e.name))
        .map((e) => e.name);
    } catch {
      folders = [];
    }
    const missing = (why: string) =>
      new SpecGaitError("not_found", why, [{ path: "workflow", rule: "an approved WF version" }]);
    const folder = folders.sort()[0];
    const stored = folder ? loadOneFolder(repoPath, join(dir, folder)) : undefined;
    if (!stored) throw missing(`No workflow definition (WF-001) in ${dir}`);
    const state = replay(stored);
    const approved = state.versions.filter((v) => v.status === "approved").at(-1);
    const file = stored.versions.find((v) => v.number === approved?.number);
    if (!approved || !file) throw missing(`${stored.id} has no approved version`);
    const workflow = new Workflow(
      parseWorkflow(file.content, `${relative(repoPath, stored.folder)}/v${file.number}.yaml`),
    );
    workflow.source = { id: stored.id, version: file.number };
    return workflow;
  }

  /** The test command and agent command in force, if the team set them. */
  testSettings(): TestSettings {
    return this.raw.settings?.tests ?? {};
  }

  /** The team settings in force, with the DS-008 defaults filled in. */
  settings(): { default: Grouping; maxChangedLines: number; exclude: string[] } {
    const s = this.raw.settings?.increments ?? {};
    return {
      default: s.default ?? DEFAULT_SETTINGS.default,
      maxChangedLines: s.max_changed_lines ?? DEFAULT_SETTINGS.maxChangedLines,
      exclude: s.exclude ?? [...DEFAULT_SETTINGS.exclude],
    };
  }

  type(name: string): TypeDefinition | undefined {
    return this.types.get(name);
  }

  typeOfId(id: string): TypeDefinition | undefined {
    return this.byPrefix.get(id.split("-")[0] ?? "");
  }

  isRoot(type: string): boolean {
    return this.raw.root_types.includes(type);
  }

  spreadsStaleness(link: LinkType): boolean {
    return this.raw.links[link]?.spreads_staleness ?? false;
  }

  /** Allowed "from -> to" pairs for a link type, for messages (BA-001-002-002). */
  allowedPairs(link: LinkType): string[] {
    return (this.raw.links[link]?.allowed ?? []).flatMap((rule) => rule.to.map((to) => `${rule.from} -> ${to}`));
  }

  linkAllowed(link: LinkType, fromType: string, toType: string): boolean {
    return (this.raw.links[link]?.allowed ?? []).some(
      (rule) =>
        (rule.from === fromType || rule.from === "*") &&
        rule.to.some((to) => to === toType || to === "*" || (to === "same" && fromType === toType)),
    );
  }
}
