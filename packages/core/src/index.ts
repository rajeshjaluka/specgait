// SpecGait core library: the DS-002 section 6 API.
// Phase 5 stub: every operation fails with "not_implemented" so the test suite runs and fails
// until Phase 6 builds it. Types here are the contract the tests are written against.

export type ArtifactStatus = "draft" | "proposed" | "approved" | "stale" | "superseded" | "parked";
export type LinkType = "derives_from" | "verifies" | "implements" | "supersedes" | "caused_by" | "governed_by";
export type Outcome = "approve" | "return" | "park";

export type ErrorCode =
  | "invalid_field"
  | "unknown_type"
  | "link_not_allowed"
  | "cycle"
  | "no_parent"
  | "transition_not_allowed"
  | "not_a_member"
  | "agent_cannot_decide"
  | "quorum_invalid"
  | "locked_under_review"
  | "hash_mismatch"
  | "history_chain_broken"
  | "merge_conflict"
  | "not_found"
  | "not_implemented";

export interface FieldProblem {
  path: string;
  rule: string;
  allowed?: string[];
}

export class SpecGaitError extends Error {
  readonly code: ErrorCode;
  readonly fields: FieldProblem[];
  constructor(code: ErrorCode, message: string, fields: FieldProblem[] = []) {
    super(message);
    this.name = "SpecGaitError";
    this.code = code;
    this.fields = fields;
  }
}

/** Who is acting. An agent sets kind "agent", its name, and optionally the workflow step. */
export interface Actor {
  name: string;
  kind: "user" | "agent";
  agent?: string;
  step?: string;
}

export interface ArtifactRef {
  id: string;
  version: number;
  status: ArtifactStatus;
  title?: string;
}

export interface LinkView {
  type: LinkType;
  id: string;
}

export interface ShowResult extends ArtifactRef {
  type: string;
  owner: string;
  content: string;
  hash: string;
  hashMatches: boolean;
  parents: LinkView[];
  children: LinkView[];
}

export interface CreateInput {
  type: string;
  title: string;
  owner: string;
  parents?: { type: LinkType; id: string }[];
  content?: string;
  actor: Actor;
}

export interface DecideInput {
  outcome: Outcome;
  role: string;
  feedback?: string;
  attachment?: string;
  reason?: string;
  evidence?: string[];
  actor: Actor;
}

export interface DecideResult {
  artifact: ArtifactRef;
  outcome: Outcome;
  counted: boolean;
  quorumMet: boolean;
  shortRoles: string[];
  markedStale: ArtifactRef[];
}

export interface StaleMark {
  id: string;
  version: number;
  cause: string;
  path: string[];
}

export interface TraceStep {
  id: string;
  link: LinkType | null;
}

export interface TraceResult {
  direction: "up" | "down";
  chains: TraceStep[][];
}

export interface AssertionCoverage {
  id: string;
  verifiedBy: string[];
  implementedBy: string[];
  gap: boolean;
  notImplemented: boolean;
}

export interface CoverageResult {
  epics: { epic: string; assertions: AssertionCoverage[] }[];
}

export interface ReadinessResult {
  ready: boolean;
  stale: string[];
  notApproved: string[];
  unverified: string[];
  parked: string[];
}

export interface HistoryEntry {
  seq: number;
  at: string;
  actor: string;
  kind: "user" | "agent";
  agent?: string;
  step?: string;
  role?: string;
  action: string;
  version?: number;
  hash?: string;
  link?: LinkType;
  target?: string;
  feedback?: string;
  attachment?: string;
  reason?: string;
  cause?: string;
  path?: string[];
  quorum_policy?: string;
  membership?: string[];
  evidence?: string[];
  parents?: string[];
  fork?: string;
  prev: string | null;
}

export interface ApprovalRecord {
  approver: string;
  role: string;
  at: string;
  version: number;
  quorumPolicy: string;
  membership: string[];
  evidence: string[];
  counted: boolean;
}

export interface CheckResult {
  artifactsChecked: number;
  problems: { id: string; code: ErrorCode; message?: string }[];
}

export interface Repo {
  readonly path: string;
  create(input: CreateInput): Promise<ArtifactRef>;
  /** Copies the latest version to draft.md and returns its path. */
  edit(id: string, actor: Actor): Promise<{ draftPath: string }>;
  /** Freezes draft.md as the next version. */
  save(id: string, actor: Actor): Promise<ArtifactRef>;
  show(id: string, version?: number): Promise<ShowResult>;
  link(from: string, type: LinkType, to: string, actor: Actor): Promise<void>;
  unlink(from: string, type: LinkType, to: string, actor: Actor): Promise<void>;
  submit(id: string, actor: Actor): Promise<ArtifactRef>;
  decide(id: string, input: DecideInput): Promise<DecideResult>;
  reactivate(id: string, actor: Actor): Promise<ArtifactRef>;
  confirm(id: string, role: string, actor: Actor): Promise<DecideResult>;
  /** Lists what approving a new version of id would mark stale. Changes nothing. */
  impact(id: string): Promise<StaleMark[]>;
  trace(id: string, direction: "up" | "down"): Promise<TraceResult>;
  coverage(epicIds: string[]): Promise<CoverageResult>;
  readiness(epicIds: string[]): Promise<ReadinessResult>;
  history(id: string): Promise<HistoryEntry[]>;
  approvals(id: string, version: number): Promise<ApprovalRecord[]>;
  parked(): Promise<ArtifactRef[]>;
  diff(id: string, versionA: number, versionB: number): Promise<string>;
  check(): Promise<CheckResult>;
}

function notImplemented(operation: string): never {
  throw new SpecGaitError("not_implemented", `${operation} is not built yet (Phase 6)`);
}

/** Loads and checks every artifact under path (ADR-004). */
export async function openRepo(path: string): Promise<Repo> {
  notImplemented(`openRepo(${path})`);
}

/** Git merge driver for history.jsonl (ADR-002). Returns the merged file content. */
export function mergeHistory(base: string, ours: string, theirs: string): string {
  notImplemented(`mergeHistory(${base.length}, ${ours.length}, ${theirs.length})`);
}

/** True when after is before with lines only added at the end (DS-004 T-2, used by CI against main). */
export function appendOnly(before: string, after: string): boolean {
  notImplemented(`appendOnly(${before.length}, ${after.length})`);
}
