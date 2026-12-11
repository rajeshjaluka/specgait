import { join } from "node:path";
import { type Group, loadGroups } from "./groups.ts";
import { sha256 } from "./hash.ts";
import { type ArtifactState, latest, replay } from "./state.ts";
import {
  appendHistory,
  draftPath,
  insideRepo,
  loadArtifacts,
  readDraft,
  removeDraft,
  splitFrontMatter,
  versionText,
  writeDraftIfMissing,
  writeVersion,
} from "./storage.ts";
import {
  type Actor,
  type ArtifactRef,
  type CreateInput,
  type FieldProblem,
  type HistoryEntry,
  notImplemented,
  type Repo,
  type ShowResult,
  SpecGaitError,
} from "./types.ts";
import { Workflow } from "./workflow.ts";

const ID_PATTERN = /^[A-Z]{2,6}-[0-9]{3,}(-[0-9]{3,}){0,2}$/;
const pad = (n: number) => String(n).padStart(3, "0");

/** Everything read from disk for one operation (ADR-004: what is on disk is the answer). */
export class Snapshot {
  readonly root: string;
  readonly workflow: Workflow;
  readonly artifacts = new Map<string, ArtifactState>();
  readonly groups: Map<string, Group>;

  constructor(root: string) {
    this.root = root;
    this.workflow = Workflow.load(root);
    for (const stored of loadArtifacts(root)) {
      const state = replay(stored);
      this.artifacts.set(state.id, state);
    }
    this.groups = loadGroups(this.artifacts);
  }

  get(id: string): ArtifactState {
    checkId(id);
    const state = this.artifacts.get(id);
    if (!state) throw new SpecGaitError("not_found", `${id} not found`, [{ path: "id", rule: "exists" }]);
    return state;
  }
}

export function checkId(id: string, path = "id"): void {
  if (!ID_PATTERN.test(id))
    throw new SpecGaitError("invalid_field", `${id} is not a valid ID`, [{ path, rule: "pattern" }]);
}

export function actorFields(actor: Actor): Pick<HistoryEntry, "actor" | "kind" | "agent" | "step" | "at"> {
  return {
    at: new Date().toISOString(),
    actor: actor.name,
    kind: actor.kind,
    ...(actor.kind === "agent" ? { agent: actor.agent ?? actor.name } : {}),
    ...(actor.step ? { step: actor.step } : {}),
  };
}

export function ref(state: ArtifactState, version = latest(state).number): ArtifactRef {
  const v = state.versions.find((x) => x.number === version);
  if (!v)
    throw new SpecGaitError("not_found", `${state.id}@${version} not found`, [{ path: "version", rule: "exists" }]);
  return { id: state.id, version: v.number, status: v.status, title: state.title };
}

export class FileRepo implements Repo {
  readonly path: string;

  constructor(path: string) {
    this.path = path;
  }

  /** Reads the repository again; every operation starts from what is on disk. */
  load(): Snapshot {
    return new Snapshot(this.path);
  }

  async create(input: CreateInput): Promise<ArtifactRef> {
    const snap = this.load();
    const fields: FieldProblem[] = [];
    if (!input.type) fields.push({ path: "type", rule: "required" });
    if (!input.title?.trim()) fields.push({ path: "title", rule: "required" });
    if (!input.owner?.trim()) fields.push({ path: "owner", rule: "required" });
    if (fields.length > 0) {
      throw new SpecGaitError("invalid_field", `Invalid: ${fields.map((f) => f.path).join(", ")}`, fields);
    }
    const type = snap.workflow.type(input.type);
    if (!type) {
      throw new SpecGaitError("unknown_type", `${input.type} is not a type in the workflow definition`, [
        { path: "type", rule: "declared in workflow" },
      ]);
    }
    if (input.parents && input.parents.length > 0) notImplemented("create with parents (ST-001-002)");
    const id = this.nextId(snap, type.prefix, type.id_levels, type.numbered_within, input.parents ?? []);
    const folder = this.folderFor(snap, type.folder ?? `${type.name}s`, id);
    const text = writeVersion(
      folder,
      { id, type: type.name, title: input.title, version: 1, owner: input.owner },
      input.content ?? "",
    );
    appendHistory(folder, { ...actorFields(input.actor), action: "created", version: 1, hash: sha256(text) });
    return { id, version: 1, status: "draft", title: input.title };
  }

  private nextId(
    snap: Snapshot,
    prefix: string,
    levels: number,
    within: string | undefined,
    parents: { id: string }[],
  ): string {
    let scope = "";
    if (levels > 1 && within) {
      const parentType = snap.workflow.type(within);
      const parent = parents.find((p) => parentType && p.id.startsWith(`${parentType.prefix}-`));
      scope = parent
        ? `${parent.id.split("-").slice(1).join("-")}-`
        : `${Array.from({ length: levels - 1 }, () => "000").join("-")}-`;
    }
    let max = 0;
    for (const id of snap.artifacts.keys()) {
      if (!id.startsWith(`${prefix}-${scope}`)) continue;
      const rest = id.slice(prefix.length + 1 + scope.length);
      if (/^\d+$/.test(rest)) max = Math.max(max, Number(rest));
    }
    return `${prefix}-${scope}${pad(max + 1)}`;
  }

  private folderFor(snap: Snapshot, template: string, id: string): string {
    const parts = id.split("-");
    const epic = parts.length > 2 ? (parts[1] ?? "000") : this.epicOf(snap, id);
    const relativeFolder = template.replaceAll("{epic}", epic).replaceAll("{number}", parts[1] ?? "000");
    return insideRepo(this.path, join(relativeFolder, id.toLowerCase()));
  }

  /** The epic number for a globally numbered artifact; found through its parents from ST-001-002 on. */
  protected epicOf(_snap: Snapshot, id: string): string {
    return id.startsWith("EP-") ? (id.split("-")[1] ?? "000") : "000";
  }

  async edit(id: string, actor: Actor): Promise<{ draftPath: string }> {
    const snap = this.load();
    const state = snap.get(id);
    if (latest(state).status === "proposed") {
      throw new SpecGaitError("locked_under_review", `${id} is under review; return or decide it first`);
    }
    void actor;
    const newest = state.stored.versions.at(-1);
    return { draftPath: writeDraftIfMissing(state.stored.folder, newest?.text ?? "") };
  }

  async save(id: string, actor: Actor): Promise<ArtifactRef> {
    const snap = this.load();
    const state = snap.get(id);
    if (latest(state).status === "proposed") {
      throw new SpecGaitError("locked_under_review", `${id} is under review; return or decide it first`);
    }
    const draft = readDraft(state.stored.folder);
    if (draft === undefined) {
      throw new SpecGaitError("not_found", `${id} has no draft; run edit first`, [{ path: "draft", rule: "exists" }]);
    }
    const { header, body } = splitFrontMatter(draft, `${id} draft.md`);
    const title = typeof header.title === "string" && header.title.trim() ? header.title : state.title;
    const version = latest(state).number + 1;
    const text = writeVersion(state.stored.folder, { id, type: state.type, title, version, owner: state.owner }, body);
    appendHistory(state.stored.folder, { ...actorFields(actor), action: "saved", version, hash: sha256(text) });
    removeDraft(state.stored.folder);
    return { id, version, status: "draft", title };
  }

  async show(id: string, version?: number): Promise<ShowResult> {
    const snap = this.load();
    const state = snap.get(id);
    const r = ref(state, version);
    const stored = state.stored.versions.find((v) => v.number === r.version);
    if (!stored) throw new SpecGaitError("not_found", `${id}@${r.version} has no file`);
    const recorded = state.stored.entries.find(
      (e) => (e.action === "created" || e.action === "saved") && e.version === r.version,
    )?.hash;
    const hash = sha256(stored.text);
    return {
      ...r,
      type: state.type,
      owner: state.owner,
      content: stored.content,
      hash,
      hashMatches: recorded === hash,
      parents: this.parents(snap, state),
      children: this.children(snap, state),
    };
  }

  protected parents(_snap: Snapshot, state: ArtifactState) {
    return state.links.map((l) => ({ type: l.type, id: l.target }));
  }

  protected children(snap: Snapshot, state: ArtifactState) {
    const found: { type: ArtifactState["links"][number]["type"]; id: string }[] = [];
    for (const other of snap.artifacts.values()) {
      for (const l of other.links) if (l.target === state.id) found.push({ type: l.type, id: other.id });
    }
    return found;
  }

  async diff(id: string, versionA: number, versionB: number): Promise<string> {
    const snap = this.load();
    const state = snap.get(id);
    const text = (n: number) => {
      const v = state.stored.versions.find((x) => x.number === n);
      if (!v) throw new SpecGaitError("not_found", `${id}@${n} not found`, [{ path: "version", rule: "exists" }]);
      return v.content.split("\n");
    };
    return lineDiff(text(versionA), text(versionB));
  }

  async history(id: string): Promise<HistoryEntry[]> {
    return this.load().get(id).stored.entries;
  }

  async link(): Promise<void> {
    notImplemented("link (ST-001-002)");
  }
  async unlink(): Promise<void> {
    notImplemented("unlink (ST-001-002)");
  }
  async submit(): Promise<ArtifactRef> {
    notImplemented("submit (ST-001-003)");
  }
  async decide(): Promise<never> {
    notImplemented("decide (ST-001-004)");
  }
  async reactivate(): Promise<ArtifactRef> {
    notImplemented("reactivate (ST-001-003)");
  }
  async confirm(): Promise<never> {
    notImplemented("confirm (ST-001-005)");
  }
  async impact(): Promise<never> {
    notImplemented("impact (ST-001-005)");
  }
  async trace(): Promise<never> {
    notImplemented("trace (ST-001-006)");
  }
  async coverage(): Promise<never> {
    notImplemented("coverage (ST-001-006)");
  }
  async readiness(): Promise<never> {
    notImplemented("readiness (ST-001-006)");
  }
  async approvals(): Promise<never> {
    notImplemented("approvals (ST-001-004)");
  }
  async parked(): Promise<never> {
    notImplemented("parked (ST-001-004)");
  }
  async check(): Promise<never> {
    notImplemented("check (ST-001-007)");
  }
}

/** A small longest-common-subsequence line diff: "  " same, "- " removed, "+ " added. */
export function lineDiff(a: string[], b: string[]): string {
  const m = a.length;
  const n = b.length;
  const table: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      const row = table[i] as number[];
      row[j] = a[i] === b[j] ? (table[i + 1]?.[j + 1] ?? 0) + 1 : Math.max(table[i + 1]?.[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const out: string[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push(`  ${a[i]}`);
      i++;
      j++;
    } else if ((table[i + 1]?.[j] ?? 0) >= (table[i]?.[j + 1] ?? 0)) out.push(`- ${a[i++]}`);
    else out.push(`+ ${b[j++]}`);
  }
  while (i < m) out.push(`- ${a[i++]}`);
  while (j < n) out.push(`+ ${b[j++]}`);
  return out.join("\n");
}

export { draftPath, versionText };
