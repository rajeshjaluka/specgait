import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseYaml } from "./safe-yaml.ts";
import { validate } from "./schema.ts";
import { type LinkType, SpecGaitError } from "./types.ts";

export interface TypeDefinition {
  name: string;
  prefix: string;
  id_levels: 1 | 2 | 3;
  numbered_within?: string;
  gate: { phase: string; group: string };
  folder?: string;
}

interface RawWorkflow {
  name: string;
  types: Record<string, Omit<TypeDefinition, "name">>;
  links: Record<LinkType, { spreads_staleness: boolean; allowed: { from: string; to: string[] }[] }>;
  root_types: string[];
}

export const LINK_TYPES: LinkType[] = [
  "derives_from",
  "verifies",
  "implements",
  "supersedes",
  "caused_by",
  "governed_by",
];

/** The workflow definition in workflow/*.yaml (DS-002 section 2), validated against the Workflow schema. */
export class Workflow {
  readonly name: string;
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

  static load(repoPath: string): Workflow {
    const dir = join(repoPath, "workflow");
    let files: string[];
    try {
      files = readdirSync(dir).filter((f) => f.endsWith(".yaml"));
    } catch {
      files = [];
    }
    const file = files.sort()[0];
    if (!file)
      throw new SpecGaitError("not_found", `No workflow definition in ${dir}`, [
        { path: "workflow", rule: "required" },
      ]);
    const where = `workflow/${file}`;
    const raw = parseYaml(readFileSync(join(dir, file), "utf8"), where);
    validate("Workflow", raw, where);
    return new Workflow(raw as RawWorkflow);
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
    return this.raw.links[link].spreads_staleness;
  }

  /** Allowed "from -> to" pairs for a link type, for messages (BA-001-002-002). */
  allowedPairs(link: LinkType): string[] {
    return this.raw.links[link].allowed.flatMap((rule) => rule.to.map((to) => `${rule.from} -> ${to}`));
  }

  linkAllowed(link: LinkType, fromType: string, toType: string): boolean {
    return this.raw.links[link].allowed.some(
      (rule) =>
        (rule.from === fromType || rule.from === "*") &&
        rule.to.some((to) => to === toType || to === "*" || (to === "same" && fromType === toType)),
    );
  }
}
