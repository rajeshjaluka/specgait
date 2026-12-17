import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { counts, currentVotes, tally, VOTE_ACTION } from "./approvals.ts";
import { describe } from "./describe.ts";
import { GitCli, type GitReader } from "./git.ts";
import { type Group, loadGroups, people, policy } from "./groups.ts";
import { sha256 } from "./hash.ts";
import { brokenLine } from "./history.ts";
import { branchOf, implementedByMerged, isOpen, openIncrementFor, requireFreeTail, stackOf } from "./increments.ts";
import { splitByGate } from "./issue-policy.ts";
import { requireTransition } from "./lifecycle.ts";
import { checkPlan, planPath, proposePlan, readPlan, writePlan } from "./plan.ts";
import * as reports from "./reports.ts";
import { byId, MAX_REPORT_BYTES, parseReport } from "./results.ts";
import { runCommand } from "./runner.ts";
import { validate } from "./schema.ts";
import { measure } from "./size.ts";
import { staleMarks } from "./staleness.ts";
import { type ArtifactState, apply, latest, replay } from "./state.ts";
import {
  appendHistory,
  draftPath,
  formatOf,
  insideRepo,
  loadArtifacts,
  readDraft,
  removeDraft,
  type StoredArtifact,
  splitVersion,
  versionText,
  writeDraftIfMissing,
  writeVersion,
} from "./storage.ts";
import {
  type Actor,
  type ApprovalRecord,
  type ArtifactRef,
  type BranchesResult,
  type CheckResult,
  type CoverageResult,
  type CreateInput,
  type DecideInput,
  type DecideResult,
  type FieldProblem,
  type HistoryEntry,
  type IncrementResult,
  type LinkType,
  type NewIssueInput,
  type PlanResult,
  type ReadinessResult,
  type Repo,
  type SettingsResult,
  type ShowResult,
  type SizeResult,
  SpecGaitError,
  type StaleMark,
  type SyncResult,
  type TestOutcome,
  type TestRecordResult,
  type TestSource,
  type TraceResult,
} from "./types.ts";
import { LINK_TYPES, parseWorkflow, Workflow } from "./workflow.ts";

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

/**
 * Applies an entry this operation just wrote to the snapshot it loaded, so one operation reads the disk once
 * (ADR-004 still holds: every operation starts from disk). The same apply() is used by replay.
 */
function record(state: ArtifactState, entry: HistoryEntry): void {
  state.stored.entries.push(entry);
  state.stored.lines.push(JSON.stringify(entry));
  apply(state, entry);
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
    const parents = input.parents ?? [];
    for (const parent of parents) this.checkLink(snap, type.name, parent.type, parent.id);
    for (const parent of parents) if (parent.type === "follows") requireFreeTail(snap, parent.id);
    const id = this.nextId(snap, type.prefix, type.id_levels, type.numbered_within, parents);
    const folder = this.folderFor(snap, type.folder ?? `${type.name}s`, id, parents);
    const header = { id, type: type.name, title: input.title, version: 1, owner: input.owner };
    const text = writeVersion(folder, header, input.content ?? "");
    appendHistory(folder, { ...actorFields(input.actor), action: "created", version: 1, hash: sha256(text) });
    for (const parent of parents) {
      appendHistory(folder, { ...actorFields(input.actor), action: "linked", link: parent.type, target: parent.id });
    }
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

  private folderFor(snap: Snapshot, template: string, id: string, parents: { id: string }[]): string {
    const parts = id.split("-");
    const epic = parts.length > 2 ? (parts[1] ?? "000") : this.epicOf(snap, id, parents);
    const relativeFolder = template.replaceAll("{epic}", epic).replaceAll("{number}", parts[1] ?? "000");
    return insideRepo(this.path, join(relativeFolder, id.toLowerCase()));
  }

  /** The epic number for a globally numbered artifact: its own, or the first epic found through its parents. */
  private epicOf(snap: Snapshot, id: string, parents: { id: string }[]): string {
    if (id.startsWith("EP-")) return id.split("-")[1] ?? "000";
    const seen = new Set<string>();
    const queue = parents.map((p) => p.id);
    while (queue.length > 0) {
      const next = queue.shift() as string;
      if (seen.has(next)) continue;
      seen.add(next);
      const parts = next.split("-");
      if (parts[0] === "EP" || parts.length > 2) return parts[1] ?? "000";
      for (const l of snap.artifacts.get(next)?.links ?? []) queue.push(l.target);
    }
    return "000";
  }

  /** Refuses a link whose target is missing or whose type pair the workflow does not allow (BA-001-002-002). */
  private checkLink(snap: Snapshot, fromType: string, link: LinkType, to: string): ArtifactState {
    checkId(to, "target");
    if (!LINK_TYPES.includes(link)) {
      throw new SpecGaitError("invalid_field", `${link} is not a link type`, [
        { path: "link", rule: "link type", allowed: LINK_TYPES },
      ]);
    }
    const target = snap.get(to);
    if (!snap.workflow.linkAllowed(link, fromType, target.type)) {
      const allowed = snap.workflow.allowedPairs(link);
      throw new SpecGaitError(
        "link_not_allowed",
        `${link} from ${fromType} to ${target.type} is not allowed. Allowed: ${allowed.join(", ")}`,
        [{ path: "link", rule: "allowed pairs", allowed }],
      );
    }
    return target;
  }

  /** A derives_from path from start to goal, if any (for cycle checks, BA-001-002-003). */
  private derivesPath(snap: Snapshot, start: string, goal: string): string[] | undefined {
    const previous = new Map<string, string>();
    const queue = [start];
    const seen = new Set([start]);
    while (queue.length > 0) {
      const current = queue.shift() as string;
      if (current === goal) {
        const path = [current];
        let step = current;
        while (previous.has(step)) {
          step = previous.get(step) as string;
          path.unshift(step);
        }
        return path;
      }
      for (const l of snap.artifacts.get(current)?.links ?? []) {
        if (l.type !== "derives_from" || seen.has(l.target)) continue;
        seen.add(l.target);
        previous.set(l.target, current);
        queue.push(l.target);
      }
    }
    return undefined;
  }

  async link(from: string, type: LinkType, to: string, actor: Actor): Promise<void> {
    const snap = this.load();
    const source = snap.get(from);
    checkId(to, "target");
    snap.get(to);
    if (type === "derives_from") {
      const back = from === to ? [from] : this.derivesPath(snap, to, from);
      if (back) {
        const cycle = [from, ...back];
        throw new SpecGaitError("cycle", `Link would form a cycle: ${cycle.join(" -> ")}`, [
          { path: "target", rule: "no cycles", allowed: cycle },
        ]);
      }
    }
    this.checkLink(snap, source.type, type, to);
    if (type === "follows") requireFreeTail(snap, to);
    if (type === "affects")
      this.requireOneGate(snap, [...source.links.filter((l) => l.type === "affects").map((l) => l.target), to]);
    if (source.links.some((l) => l.type === type && l.target === to)) return;
    appendHistory(source.stored.folder, { ...actorFields(actor), action: "linked", link: type, target: to });
  }

  async unlink(from: string, type: LinkType, to: string, actor: Actor): Promise<void> {
    const snap = this.load();
    checkId(to, "target");
    const source = snap.get(from);
    if (!source.links.some((l) => l.type === type && l.target === to)) {
      throw new SpecGaitError("not_found", `${from} has no ${type} link to ${to}`, [{ path: "link", rule: "exists" }]);
    }
    appendHistory(source.stored.folder, { ...actorFields(actor), action: "unlinked", link: type, target: to });
  }

  /** BA-001-002-005: a non-root artifact needs a derives_from link before it can be approved. */
  requireParent(snap: Snapshot, state: ArtifactState): void {
    if (snap.workflow.isRoot(state.type)) return;
    if (state.links.some((l) => l.type === "derives_from")) return;
    // An issue's parent is what it affects (ADR-007).
    if (state.links.some((l) => l.type === "affects")) return;
    throw new SpecGaitError("no_parent", `${state.id} cannot be approved: no parent link`, [
      { path: "derives_from", rule: "required for non-root types" },
    ]);
  }

  async edit(id: string, actor: Actor): Promise<{ draftPath: string }> {
    const snap = this.load();
    const state = snap.get(id);
    if (latest(state).status === "proposed") {
      throw new SpecGaitError("locked_under_review", `${id} is under review; return or decide it first`);
    }
    void actor;
    const newest = state.stored.versions.at(-1);
    return { draftPath: writeDraftIfMissing(state.stored.folder, newest?.text ?? "", formatOf(state.type)) };
  }

  async save(id: string, actor: Actor): Promise<ArtifactRef> {
    const snap = this.load();
    const state = snap.get(id);
    if (latest(state).status === "proposed") {
      throw new SpecGaitError("locked_under_review", `${id} is under review; return or decide it first`);
    }
    const format = formatOf(state.type);
    const draft = readDraft(state.stored.folder, format);
    if (draft === undefined) {
      throw new SpecGaitError("not_found", `${id} has no draft; run edit first`, [{ path: "draft", rule: "exists" }]);
    }
    const { header, body } = splitVersion(draft, `${id} draft.${format}`, format);
    // A workflow version must be a valid definition with valid settings before it can be saved (ADR-005).
    if (state.type === "workflow") parseWorkflow(body, `${id} draft.yaml`);
    const title = typeof header.title === "string" && header.title.trim() ? header.title : state.title;
    const version = latest(state).number + 1;
    const text = writeVersion(state.stored.folder, { id, type: state.type, title, version, owner: state.owner }, body);
    appendHistory(state.stored.folder, { ...actorFields(actor), action: "saved", version, hash: sha256(text) });
    removeDraft(state.stored.folder, format);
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

  /** Draft to proposed (BA-001-003-001). The owner or an agent may submit, as docs/workflow.md allows for drafts. */
  async submit(id: string, actor: Actor): Promise<ArtifactRef> {
    const snap = this.load();
    const state = snap.get(id);
    const current = latest(state);
    requireTransition(id, current.number, current.status, "proposed");
    if (actor.kind === "user" && actor.name !== state.owner) {
      throw new SpecGaitError("not_a_member", `Only the owner ${state.owner} or an agent can submit ${id}`, [
        { path: "actor", rule: "owner" },
      ]);
    }
    appendHistory(state.stored.folder, { ...actorFields(actor), action: "submitted", version: current.number });
    return ref(this.load().get(id));
  }
  /**
   * Approve, return or park (ST-001-004). Agents never decide (BA-001-004-005). A vote is recorded with the
   * policy and membership in force (BA-001-004-007); the tally is recomputed now, and only the vote that
   * completes the quorum carries quorum_met (DS-005 v3). The owner may park their own draft directly.
   */
  async decide(id: string, input: DecideInput): Promise<DecideResult> {
    const { outcome, actor } = input;
    const snap = this.load();
    const state = snap.get(id);
    const current = latest(state);
    if (actor.kind === "agent") {
      throw new SpecGaitError("agent_cannot_decide", `An agent cannot ${outcome} ${id}; a group member must`, [
        { path: "actor", rule: "user" },
      ]);
    }
    const action = VOTE_ACTION[outcome];
    if (!action)
      throw new SpecGaitError("invalid_field", `Unknown outcome ${outcome}`, [
        { path: "outcome", rule: "approve, return or park" },
      ]);
    const target = outcome === "approve" ? "approved" : outcome === "return" ? "draft" : "parked";
    requireTransition(id, current.number, current.status, target);
    if (outcome === "return" && !input.feedback?.trim() && !input.attachment) {
      throw new SpecGaitError("invalid_field", "A return needs feedback: text or an attached document", [
        { path: "feedback", rule: "required" },
      ]);
    }
    if (outcome === "park" && !input.reason?.trim()) {
      throw new SpecGaitError("invalid_field", "Parking needs a reason", [{ path: "reason", rule: "required" }]);
    }
    const details = {
      ...actorFields(actor),
      role: input.role,
      action,
      version: current.number,
      ...(input.feedback ? { feedback: input.feedback } : {}),
      ...(input.attachment ? { attachment: input.attachment } : {}),
      ...(input.reason ? { reason: input.reason } : {}),
      ...(input.evidence?.length ? { evidence: input.evidence } : {}),
    };
    if (current.status === "draft") {
      // Only parking can leave draft here (draft to proposed is submit). The owner parks their own idea.
      if (actor.name !== state.owner) {
        throw new SpecGaitError("not_a_member", `Only the owner ${state.owner} can park ${id} while it is a draft`, [
          { path: "actor", rule: "owner" },
        ]);
      }
      appendHistory(state.stored.folder, { ...details, counted: true, quorum_met: true });
      return {
        artifact: ref(this.load().get(id)),
        outcome,
        counted: true,
        quorumMet: true,
        shortRoles: [],
        markedStale: [],
      };
    }
    const group = this.gateGroup(snap, state);
    this.requireMember(group, actor, input.role);
    if (outcome === "approve") this.requireParent(snap, state);
    const counted = counts(group, state.owner, actor.name);
    const votes = currentVotes(state.stored.entries, current.number, {
      actor: actor.name,
      role: input.role,
      action,
      counted,
    });
    const { met, shortRoles } = tally(group, votes, action);
    // Staleness spreads only when a new baseline replaces an earlier one (ST-001-005).
    const replacesBaseline = state.versions.some((v) => v.status === "approved" || v.status === "stale");
    record(
      state,
      appendHistory(state.stored.folder, {
        ...details,
        quorum_policy: policy(group),
        membership: people(group),
        counted,
        quorum_met: met,
      }),
    );
    const markedStale = met && outcome === "approve" && replacesBaseline ? this.markStale(snap, id, actor) : [];
    return { artifact: ref(state), outcome, counted, quorumMet: met, shortRoles, markedStale };
  }

  /** Records a marked_stale entry on each dependent of id's new baseline (BA-001-005-001, BA-001-005-002). */
  private markStale(snap: Snapshot, id: string, actor: Actor): ArtifactRef[] {
    const marks = staleMarks(snap, id);
    for (const mark of marks) {
      const dependent = snap.get(mark.id);
      record(
        dependent,
        appendHistory(dependent.stored.folder, {
          ...actorFields(actor),
          action: "marked_stale",
          version: mark.version,
          cause: mark.cause,
          path: mark.path,
        }),
      );
    }
    return marks.map((m) => ref(snap.get(m.id), m.version));
  }

  /**
   * Parked to draft, by the owner only (BA-001-003-005). Earlier outcomes and feedback stay in history;
   * the version keeps its number so the review record stays attached to it.
   */
  async reactivate(id: string, actor: Actor): Promise<ArtifactRef> {
    const snap = this.load();
    const state = snap.get(id);
    const current = latest(state);
    requireTransition(id, current.number, current.status, "draft");
    if (current.status !== "parked") {
      throw new SpecGaitError("transition_not_allowed", `${id}@${current.number} is not parked`);
    }
    if (actor.name !== state.owner) {
      throw new SpecGaitError("not_a_member", `Only the owner ${state.owner} can reactivate ${id}`, [
        { path: "actor", rule: "owner" },
      ]);
    }
    appendHistory(state.stored.folder, { ...actorFields(actor), action: "reactivated", version: current.number });
    return ref(this.load().get(id));
  }
  /**
   * A stale version is unaffected: when the gate's group meets quorum on confirmations, it returns to approved
   * with no new content (BA-001-005-004). Confirming spreads no staleness, because nothing changed.
   */
  async confirm(id: string, role: string, actor: Actor): Promise<DecideResult> {
    const snap = this.load();
    const state = snap.get(id);
    const current = latest(state);
    if (actor.kind === "agent") {
      throw new SpecGaitError("agent_cannot_decide", `An agent cannot confirm ${id}; a group member must`, [
        { path: "actor", rule: "user" },
      ]);
    }
    requireTransition(id, current.number, current.status, "approved");
    if (current.status !== "stale") {
      throw new SpecGaitError("transition_not_allowed", `${id}@${current.number} is ${current.status}, not stale`);
    }
    const group = this.gateGroup(snap, state);
    this.requireMember(group, actor, role);
    const counted = counts(group, state.owner, actor.name);
    const votes = currentVotes(state.stored.entries, current.number, {
      actor: actor.name,
      role,
      action: "confirmed",
      counted,
    });
    const { met, shortRoles } = tally(group, votes, "confirmed");
    appendHistory(state.stored.folder, {
      ...actorFields(actor),
      role,
      action: "confirmed",
      version: current.number,
      quorum_policy: policy(group),
      membership: people(group),
      counted,
      quorum_met: met,
    });
    return {
      artifact: ref(this.load().get(id)),
      outcome: "approve",
      counted,
      quorumMet: met,
      shortRoles,
      markedStale: [],
    };
  }

  /** What approving a new version of id would mark stale. Writes nothing (BA-001-005-006). */
  async impact(id: string): Promise<StaleMark[]> {
    const snap = this.load();
    snap.get(id);
    return staleMarks(snap, id);
  }

  /** The group that reviews this artifact: its type's group, or for an issue the group of what it affects (T-15). */
  private gateGroup(snap: Snapshot, state: ArtifactState): Group {
    const gate = snap.workflow.type(state.type)?.gate;
    let groupName = gate && "group" in gate ? gate.group : undefined;
    if (gate && "from" in gate) {
      const targets = state.links.filter((l) => l.type === gate.from).map((l) => l.target);
      if (targets.length === 0)
        throw new SpecGaitError("no_parent", `${state.id} has no ${gate.from} link, so it has no gate`, [
          { path: gate.from, rule: "required for this type" },
        ]);
      groupName = this.requireOneGate(snap, targets);
    }
    const group = groupName ? snap.groups.get(groupName) : undefined;
    if (!group) {
      throw new SpecGaitError(
        "not_a_member",
        `No approval group ${groupName ?? "(none)"} for ${state.type} in FND-003`,
      );
    }
    return group;
  }

  /** The fixed gate group of an artifact's type; undefined for a type whose gate comes from a link. */
  private groupOf(snap: Snapshot, id: string): string | undefined {
    const gate = snap.workflow.type(snap.get(id).type)?.gate;
    return gate && "group" in gate ? gate.group : undefined;
  }

  /** All of one issue's affects targets share one gate (ADR-007); returns that group. */
  private requireOneGate(snap: Snapshot, targets: string[]): string | undefined {
    const groups = [...new Set(targets.map((t) => this.groupOf(snap, t)))];
    if (groups.length > 1)
      throw new SpecGaitError(
        "issue_gates_differ",
        `${targets.join(", ")} have different gates: ${groups.join(", ")}`,
        [{ path: "affects", rule: "one gate per issue", allowed: groups.filter((g): g is string => Boolean(g)) }],
      );
    return groups[0];
  }

  private requireMember(group: Group, actor: Actor, role: string): void {
    if (group.members.some((m) => m.name === actor.name && m.role === role)) return;
    throw new SpecGaitError("not_a_member", `${actor.name} is not a ${role} in group ${group.name}`, [
      { path: "actor", rule: `member of ${group.name}`, allowed: group.members.map((m) => `${m.name} (${m.role})`) },
    ]);
  }

  async trace(id: string, direction: "up" | "down"): Promise<TraceResult> {
    return reports.trace(this.load(), id, direction);
  }
  async coverage(epicIds: string[]): Promise<CoverageResult> {
    return reports.coverage(this.load(), epicIds);
  }
  async readiness(epicIds: string[]): Promise<ReadinessResult> {
    return reports.readiness(this.load(), epicIds);
  }
  /** The approval records for one version, as recorded at the time (BA-001-004-007). */
  async approvals(id: string, version: number): Promise<ApprovalRecord[]> {
    return this.load()
      .get(id)
      .stored.entries.filter((e) => e.action === "approved" && e.version === version)
      .map((e) => ({
        approver: e.actor,
        role: e.role ?? "",
        at: e.at,
        version,
        quorumPolicy: e.quorum_policy ?? "",
        membership: e.membership ?? [],
        evidence: e.evidence ?? [],
        counted: e.counted !== false,
      }));
  }

  /** Artifacts whose latest version is parked (BA-001-004-010). */
  async parked(): Promise<ArtifactRef[]> {
    return [...this.load().artifacts.values()].filter((a) => latest(a).status === "parked").map((a) => ref(a));
  }
  /** Re-reads every artifact from disk and reports tampering, broken chains, schema problems and likely secrets. */
  // EP-003 (DS-008 version 2): built story by story in Sprint 002; their tests are pending until then.
  /** The settings of the approved workflow version in force (BA-003-002-001 to -004, ADR-005). */
  async settings(): Promise<SettingsResult> {
    const snap = this.load();
    const source = snap.workflow.source;
    if (!source) throw new SpecGaitError("not_found", "The workflow definition is not a WF artifact");
    return { workflow: ref(snap.get(source.id), source.version), ...snap.workflow.settings() };
  }
  /**
   * Creates an INC draft implementing exactly the named approved items (BA-003-003-001, -002). An epic expands to
   * its approved stories not yet implemented by a merged increment (BA-003-003-003). If an item is already in an
   * open increment, the new one joins that stack as its next part (BA-003-003-004).
   */
  async createIncrement(input: {
    implements?: string[];
    branch?: string;
    actor: Actor;
    /** For a split: the part to follow, even when its items are no longer open elsewhere. */
    follows?: string;
  }): Promise<IncrementResult> {
    const named = input.implements ?? [];
    if (named.length === 0)
      throw new SpecGaitError("invalid_field", "Name the items the increment implements", [
        { path: "implements", rule: "required" },
      ]);
    let snap = this.load();
    const items: string[] = [];
    for (const id of named) {
      const state = snap.get(id);
      const expanded =
        state.type === "epic"
          ? [...snap.artifacts.values()]
              .filter(
                (s) =>
                  s.type === "story" &&
                  s.links.some((l) => l.type === "derives_from" && l.target === id) &&
                  latest(s).status === "approved" &&
                  !implementedByMerged(snap, s.id),
              )
              .map((s) => s.id)
              .sort()
          : [id];
      for (const item of expanded) if (!items.includes(item)) items.push(item);
    }
    const notReady = items
      .map((id) => snap.get(id))
      .filter((s) => latest(s).status !== "approved")
      .map((s) => ({ path: s.id, rule: latest(s).status }));
    if (notReady.length > 0)
      throw new SpecGaitError(
        "item_not_ready",
        `Only approved items can be implemented: ${notReady.map((f) => `${f.path} is ${f.rule}`).join(", ")}`,
        notReady,
      );
    for (const id of items) this.checkLink(snap, "increment", "implements", id);
    const stacks = [...new Set(items.map((id) => openIncrementFor(snap, id)).filter((x): x is string => !!x))]
      .map((id) => stackOf(snap, id))
      .filter((stack, i, all) => all.findIndex((s) => s[0] === stack[0]) === i);
    if (stacks.length > 1)
      throw new SpecGaitError("item_not_ready", "The items are in different open stacks; name items from one", [
        { path: "implements", rule: "one open stack", allowed: stacks.map((s) => s.at(-1) ?? "") },
      ]);
    const follows = input.follows ?? stacks[0]?.at(-1);
    const branch = input.branch ?? (await (await GitCli.open(this.path)).currentBranch());
    if (!branch)
      throw new SpecGaitError("invalid_field", "No branch is checked out; pass --branch", [
        { path: "branch", rule: "required" },
      ]);
    const scope = this.sprintScopeFor(snap, items);
    const parents = [
      ...(scope ? [{ type: "derives_from" as const, id: scope }] : []),
      ...items.map((id) => ({ type: "implements" as const, id })),
      ...(follows ? [{ type: "follows" as const, id: follows }] : []),
    ];
    const content = [
      `# Increment for ${items.join(", ")}`,
      "",
      `Branch: \`${branch}\``,
      "",
      "## Implements",
      "",
      ...items.map((id) => `- ${id} ${snap.get(id).title}`),
    ].join("\n");
    const created = await this.create({
      type: "increment",
      title: `Implements ${items.join(", ")}`,
      owner: input.actor.kind === "agent" ? snap.get(items[0] ?? "").owner : input.actor.name,
      content,
      parents,
      actor: input.actor,
    });
    snap = this.load();
    const stack = stackOf(snap, created.id);
    return {
      increment: created,
      implements: items,
      branch,
      ...(follows ? { follows } : {}),
      part: stack.indexOf(created.id) + 1,
      of: stack.length,
    };
  }

  /** The approved sprint scope covering the items' epic, so the increment has a parent (BA-001-002-005). */
  private sprintScopeFor(snap: Snapshot, items: string[]): string | undefined {
    const epics = new Set<string>();
    const queue = [...items];
    const seen = new Set<string>();
    while (queue.length > 0) {
      const id = queue.shift() as string;
      if (seen.has(id)) continue;
      seen.add(id);
      const state = snap.artifacts.get(id);
      if (!state) continue;
      if (state.type === "epic") epics.add(id);
      for (const l of state.links) if (l.type === "derives_from" || l.type === "affects") queue.push(l.target);
    }
    return [...snap.artifacts.values()]
      .filter(
        (s) =>
          s.type === "sprint-scope" &&
          latest(s).status === "approved" &&
          s.links.some((l) => l.type === "derives_from" && epics.has(l.target)),
      )
      .map((s) => s.id)
      .sort()
      .at(-1);
  }
  /**
   * propose writes plan.yaml (BA-003-004-001, -002, -004); check re-checks an edited plan and changes nothing; save
   * checks, then creates one INC draft per entry, split into a stack where marked (BA-003-004-003).
   */
  async planIncrements(sprintId: string, mode: "propose" | "check" | "save", actor: Actor): Promise<PlanResult> {
    const snap = this.load();
    const sprint = snap.get(sprintId);
    if (sprint.type !== "sprint-scope")
      throw new SpecGaitError("invalid_field", `${sprintId} is not a sprint scope`, [{ path: "sprint", rule: "type" }]);
    const file = planPath(sprint);
    const plan = mode === "propose" ? proposePlan(snap, sprint) : readPlan(file);
    if (mode === "propose") writePlan(file, plan);
    const problems = checkPlan(snap, sprint, plan);
    const result = (saved: boolean, increments: PlanResult["increments"]): PlanResult => ({
      file,
      saved,
      increments,
      leftOut: plan.leftOut,
      problems,
    });
    const entries = plan.entries.map(({ items, split }) => ({ items, ...(split ? { split } : {}) }));
    if (mode !== "save") return result(false, entries);
    if (problems.length > 0)
      throw new SpecGaitError(
        "plan_invalid",
        `The plan has problems: ${problems.map((p) => `${p.rule} ${p.items.join(" -> ")}`).join("; ")}`,
        problems.map((p) => ({ path: p.items.join(", "), rule: p.rule })),
      );
    const saved: PlanResult["increments"] = [];
    for (const entry of plan.entries) {
      const branch = entry.branch ?? entry.items[0]?.toLowerCase() ?? "work";
      const first = await this.createIncrement({ implements: entry.items, branch, actor });
      const created = [first.increment.id];
      for (let part = 2; part <= (entry.split ?? 1); part++)
        created.push(
          (await this.createIncrement({ implements: first.implements, branch: `${branch}-part-${part}`, actor }))
            .increment.id,
        );
      saved.push({ items: entry.items, ...(entry.split ? { split: entry.split } : {}), created });
    }
    return result(true, saved);
  }

  /** Turns an increment into a stack: a new increment for the rest that follows it (BA-003-004-005). */
  async splitIncrement(id: string, actor: Actor): Promise<IncrementResult> {
    const snap = this.load();
    const state = snap.get(id);
    if (state.type !== "increment")
      throw new SpecGaitError("invalid_field", `${id} is not an increment`, [{ path: "id", rule: "type" }]);
    if (!isOpen(state))
      throw new SpecGaitError(
        "item_not_ready",
        `${id} is ${latest(state).status}; only an open increment can be split`,
        [{ path: id, rule: latest(state).status }],
      );
    const items = state.links.filter((l) => l.type === "implements").map((l) => l.target);
    const tail = stackOf(snap, id).at(-1) ?? id;
    const branch = (await (await GitCli.open(this.path)).currentBranch()) ?? `${id.toLowerCase()}-next`;
    return this.createIncrement({ implements: items, branch, actor, follows: tail });
  }
  /**
   * Records why an increment may exceed the review-size budget (BA-003-005-004) as a reason_recorded history line,
   * so it can be given at any time, including during review (the owner's choice, Dec 17, 2026). The latest one counts.
   */
  async setIncrementReason(id: string, reason: string, actor: Actor): Promise<void> {
    const state = this.load().get(id);
    if (state.type !== "increment")
      throw new SpecGaitError("invalid_field", `${id} is not an increment`, [{ path: "id", rule: "type" }]);
    if (!reason.trim())
      throw new SpecGaitError("invalid_field", "The reason is empty", [{ path: "reason", rule: "required" }]);
    appendHistory(state.stored.folder, {
      ...actorFields(actor),
      action: "reason_recorded",
      version: latest(state).number,
      reason: reason.trim(),
    });
  }
  /**
   * Counts an increment's changed lines against the team budget (BA-003-005-001 to -005). Without an ID it uses the
   * open increment recorded for the current branch. Each part of a stack is counted from the part before it.
   */
  async incrementSize(id?: string, base?: string): Promise<SizeResult> {
    const snap = this.load();
    const git = await GitCli.open(this.path);
    const current = await git.currentBranch();
    const inc = id ? snap.get(id) : this.incrementOnBranch(snap, current);
    if (inc && inc.type !== "increment")
      throw new SpecGaitError("invalid_field", `${inc.id} is not an increment`, [{ path: "id", rule: "type" }]);
    const branch = inc ? branchOf(inc.stored.versions.at(-1)?.content ?? "") : undefined;
    const head = branch && (await git.hasRef(branch)) ? branch : "HEAD";
    const stack = inc ? stackOf(snap, inc.id) : [];
    const position = inc ? stack.indexOf(inc.id) : 0;
    const before = position > 0 ? snap.get(stack[position - 1] as string) : undefined;
    const previousBranch = before ? branchOf(before.stored.versions.at(-1)?.content ?? "") : undefined;
    let from = base ?? (previousBranch && (await git.hasRef(previousBranch)) ? previousBranch : undefined);
    if (!from) {
      const main = await git.defaultBranch();
      from = (await git.hasRef(main)) ? main : `origin/${main}`;
    }
    if (!(await git.hasRef(from)))
      throw new SpecGaitError("not_found", `${from} is not a branch or commit here`, [
        { path: "base", rule: "exists" },
      ]);
    const settings = snap.workflow.settings();
    const records = new Set(
      [...snap.artifacts.values()].map((s) => relative(this.path, s.stored.folder).split(sep).join("/")),
    );
    const stories = inc
      ? inc.links
          .filter((l) => l.type === "implements" && snap.artifacts.get(l.target)?.type === "story")
          .map((l) => l.target)
      : [];
    const measured = await measure({
      git,
      base: from,
      head,
      budget: settings.maxChangedLines,
      exclude: settings.exclude,
      stories,
      isRecord: (path) => records.has(dirname(path)),
    });
    const reason = inc?.stored.entries.filter((e) => e.action === "reason_recorded").at(-1)?.reason;
    return {
      ...(inc ? { increment: inc.id } : {}),
      ...(reason ? { reason } : {}),
      part: position + 1,
      of: Math.max(stack.length, 1),
      ...measured,
    };
  }

  /** Way 1 (OQ-026): reads a Vitest, Jest, SpecGait JSON or JUnit XML report and records each matched result. */
  async importTestResults(
    file: string,
    actor: Actor,
    options: { source?: "file" | "tool" | "llm"; runner?: string; commit?: string } = {},
  ): Promise<TestRecordResult> {
    const path = resolve(this.path, file);
    if (!existsSync(path))
      throw new SpecGaitError("not_found", `${file} not found`, [{ path: "report", rule: "exists" }]);
    if (statSync(path).size > MAX_REPORT_BYTES)
      throw new SpecGaitError("invalid_field", `${file} is larger than ${MAX_REPORT_BYTES} bytes`, [
        { path: "report", rule: "size" },
      ]);
    const { results, unmatched } = byId(parseReport(readFileSync(path, "utf8")));
    const commit = options.commit ?? (await (await GitCli.open(this.path)).commitOf("HEAD"));
    return this.recordResults(results, unmatched, actor, options.source ?? "file", commit, options.runner);
  }

  /** Way 3 (OQ-026): a person records one result by hand, for the commit checked out unless one is named. */
  async recordTestResult(id: string, outcome: TestOutcome, actor: Actor, commit?: string): Promise<TestRecordResult> {
    if (!["pass", "fail", "skipped"].includes(outcome))
      throw new SpecGaitError("invalid_field", `${outcome} is not an outcome`, [
        { path: "outcome", rule: "one of", allowed: ["pass", "fail", "skipped"] },
      ]);
    this.load().get(id);
    const at = commit ?? (await (await GitCli.open(this.path)).commitOf("HEAD"));
    return this.recordResults(new Map([[id, { outcome, tests: 1 }]]), [], actor, "manual", at);
  }

  /** Ways 2 and 4 (OQ-026): runs the approved test command, or the agent command, then records its report. */
  async runTests(actor: Actor, options: { agent?: boolean } = {}): Promise<TestRecordResult> {
    const settings = this.load().workflow.testSettings();
    const runner = options.agent ? settings.agent : settings.run;
    if (!runner)
      throw new SpecGaitError(
        "invalid_setting",
        `The team settings have no tests.${options.agent ? "agent" : "run"} command; add one in WF-001`,
        [{ path: `settings.tests.${options.agent ? "agent" : "run"}`, rule: "required" }],
      );
    const report = insideRepo(this.path, runner.report);
    await runCommand(runner.command, this.path, report);
    return this.importTestResults(report, actor, {
      source: options.agent ? "llm" : "tool",
      runner: options.agent ? settings.agent?.name : runner.command[0],
    });
  }

  private recordResults(
    results: Map<string, { outcome: TestOutcome; tests: number }>,
    unmatched: string[],
    actor: Actor,
    source: TestSource,
    commit: string,
    runner?: string,
  ): TestRecordResult {
    const snap = this.load();
    const recorded: TestRecordResult["recorded"] = [];
    const missing = [...unmatched];
    for (const [id, r] of [...results].sort(([a], [b]) => a.localeCompare(b))) {
      const state = snap.artifacts.get(id);
      if (!state) {
        missing.push(id);
        continue;
      }
      appendHistory(state.stored.folder, {
        ...actorFields(actor),
        action: "test_recorded",
        version: latest(state).number,
        outcome: r.outcome,
        source,
        commit,
        ...(runner ? { runner } : {}),
        tests: r.tests,
      });
      recorded.push({ id, outcome: r.outcome, tests: r.tests });
    }
    return { commit, source, recorded, unmatched: missing };
  }

  /** The newest open increment recorded for this branch. */
  private incrementOnBranch(snap: Snapshot, branch: string | undefined): ArtifactState | undefined {
    if (!branch) return undefined;
    return [...snap.artifacts.values()]
      .filter((s) => isOpen(s) && branchOf(s.stored.versions.at(-1)?.content ?? "") === branch)
      .sort((a, b) => a.id.localeCompare(b.id))
      .at(-1);
  }
  /**
   * The pull request description (BA-003-006-001 to -003): items with titles, who raised its issues, the tests and
   * evals that verify them, and the size against the budget with any reason, under the repository's template headings.
   */
  async describeIncrement(id?: string): Promise<{ increment: string; markdown: string }> {
    const snap = this.load();
    let incId = id;
    if (!incId) {
      const git = await GitCli.open(this.path);
      incId = this.incrementOnBranch(snap, await git.currentBranch())?.id;
      if (!incId)
        throw new SpecGaitError("not_found", "No open increment is recorded for this branch; name one", [
          { path: "id", rule: "exists" },
        ]);
    }
    const inc = snap.get(incId);
    if (inc.type !== "increment")
      throw new SpecGaitError("invalid_field", `${incId} is not an increment`, [{ path: "id", rule: "type" }]);
    const size = await this.incrementSize(incId);
    const git = await GitCli.open(this.path);
    const branch = branchOf(inc.stored.versions.at(-1)?.content ?? "");
    const commit = await git.commitOf(branch && (await git.hasRef(branch)) ? branch : "HEAD");
    const markdown = describe({ snap, root: this.path, increment: incId, size, commit });
    return { increment: incId, markdown };
  }
  /** Remote branches whose work is on the default branch, and those kept with the reason (BA-003-001-003/004). */
  async branches(): Promise<BranchesResult> {
    return branchReport(await GitCli.open(this.path));
  }
  /**
   * Deletes the named remote branches (BA-003-001-003). Refuses an agent (EV-035) and anyone who is neither a
   * branch's author nor a developer-group member (OQ-021); deletes nothing unless every name is offered (T-13).
   */
  async deleteBranches(names: string[], actor: Actor): Promise<BranchesResult> {
    if (actor.kind === "agent")
      throw new SpecGaitError("agent_cannot_delete", "An agent cannot delete branches; a person confirms deletion", [
        { path: "actor", rule: "person" },
      ]);
    const git = await GitCli.open(this.path);
    const report = await branchReport(git);
    const offered = new Map(report.offered.map((b) => [b.branch, b]));
    const missing = names.filter((n) => !offered.has(n));
    if (missing.length > 0 || names.length === 0)
      throw new SpecGaitError(
        "branch_not_offered",
        `Not offered for deletion: ${missing.join(", ") || "no branch named"}`,
        [{ path: "branches", rule: "offered" }],
      );
    const group = this.load().groups.get(DEVELOPER_GROUP);
    const developers = new Set((group ? people(group) : []).map((p) => p.toLowerCase()));
    const me = actor.name.toLowerCase();
    const refused = names.filter(
      (n) => !developers.has(me) && !(offered.get(n)?.authors ?? []).some((a) => a.toLowerCase() === me),
    );
    if (refused.length > 0)
      throw new SpecGaitError(
        "not_allowed_to_delete",
        `${actor.name} is neither the author of ${refused.join(", ")} nor in the ${DEVELOPER_GROUP} group`,
        [{ path: "actor", rule: "author or developer" }],
      );
    for (const name of names) await git.deleteRemoteBranch(name);
    return { ...report, offered: report.offered.filter((b) => !names.includes(b.branch)), deleted: [...names] };
  }
  /** Switches to the default branch, pulls and prunes deleted remote branches (BA-003-001-005). */
  async sync(): Promise<SyncResult> {
    return (await GitCli.open(this.path)).syncDefault();
  }
  /**
   * Records an issue against the artifacts it affects (BA-003-007-001): one ISS draft per gate group, each later
   * one joined to the first by shares_cause (the issue policy, ADR-007). An agent may record an issue.
   */
  async newIssue(input: NewIssueInput): Promise<ArtifactRef[]> {
    if (input.affects.length === 0)
      throw new SpecGaitError("invalid_field", "An issue needs at least one artifact it affects", [
        { path: "affects", rule: "required" },
      ]);
    const snap = this.load();
    for (const id of input.affects) this.checkLink(snap, "issue", "affects", id);
    const parts = splitByGate(input.affects.map((id) => ({ id, group: this.groupOf(snap, id) ?? "" })));
    const created: ArtifactRef[] = [];
    for (const part of parts) {
      const issue = await this.create({
        type: "issue",
        title: input.title,
        owner: input.owner,
        content: input.description,
        parents: part.map((t) => ({ type: "affects" as const, id: t.id })),
        actor: input.actor,
      });
      const first = created[0];
      if (first) await this.link(issue.id, "shares_cause", first.id, input.actor);
      created.push(issue);
    }
    return created;
  }

  async check(): Promise<CheckResult> {
    const problems: CheckResult["problems"] = [];
    const stored = loadArtifacts(this.path);
    for (const artifact of stored) problems.push(...checkArtifact(artifact));
    return { artifactsChecked: stored.length, problems };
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

// Common credential shapes (DS-004 T-8). A match is a warning for a person to look at, not proof of a leak.
const SECRET_PATTERNS: [string, RegExp][] = [
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b/],
  ["GitHub fine-grained token", /\bgithub_pat_[A-Za-z0-9_]{60,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Anthropic or OpenAI key", /\bsk-(ant-)?[A-Za-z0-9_-]{32,}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

/** The checks for one artifact folder, as read from disk (ST-001-007, DS-004 T-1, T-3, T-8). */
export function checkArtifact(artifact: StoredArtifact): CheckResult["problems"] {
  const id = artifact.id;
  const problems: CheckResult["problems"] = [];
  const broken = brokenLine(`${artifact.lines.join("\n")}\n`);
  if (broken !== undefined) {
    problems.push({
      id,
      code: "history_chain_broken",
      message: `history.jsonl line ${broken} does not chain to the line before it`,
    });
  }
  artifact.entries.forEach((entry, index) => {
    try {
      validate("HistoryEntry", entry, `${id} history line ${index + 1}`);
    } catch (error) {
      problems.push({ id, code: "invalid_field", message: (error as Error).message });
    }
  });
  for (const version of artifact.versions) {
    try {
      validate("VersionHeader", version.header, `${id} v${version.number}`);
    } catch (error) {
      problems.push({ id, code: "invalid_field", message: (error as Error).message });
    }
    const recorded = artifact.entries.find(
      (e) => (e.action === "created" || e.action === "saved") && e.version === version.number,
    )?.hash;
    if (recorded === undefined) {
      problems.push({ id, code: "hash_mismatch", message: `v${version.number} has no created or saved entry` });
    } else if (recorded !== sha256(version.text)) {
      problems.push({ id, code: "hash_mismatch", message: `v${version.number} changed after it was saved` });
    }
    for (const [name, pattern] of SECRET_PATTERNS) {
      if (pattern.test(version.text)) {
        problems.push({
          id,
          code: "invalid_field",
          message: `v${version.number} looks like it contains a secret (${name}); remove it and rotate the credential`,
        });
      }
    }
  }
  return problems;
}

const DEVELOPER_GROUP = "developer";

async function branchReport(git: GitReader): Promise<BranchesResult> {
  const defaultBranch = await git.defaultBranch();
  const report: BranchesResult = { defaultBranch, offered: [], kept: [], deleted: [] };
  for (const branch of await git.remoteBranches()) {
    const check = await git.mergedInto(branch, defaultBranch);
    if (check.merged) report.offered.push({ branch, how: check.how, commit: check.commit, authors: check.authors });
    else {
      const n = check.unmatched;
      report.kept.push({ branch, reason: `${n} commit${n === 1 ? "" : "s"} not found on ${defaultBranch}` });
    }
  }
  return report;
}
