import "./common.tsp";
using JsonSchema;
namespace SpecGait.V1;

/** What every command prints with --json */
@extension("additionalProperties", false)
model CliResult {
  ok:       boolean;
  result?:  Record<unknown>;
  error?:   CliError;
}

@extension("additionalProperties", false)
model CliError {
  code:     ErrorCode;
  message:  string;
  fields:   FieldProblem[];
}

@extension("additionalProperties", false)
model FieldProblem {
  path:      string;
  rule:      string;
  allowed?:  string[];
}

enum ErrorCode {
  invalid_field, unknown_type, link_not_allowed, cycle, no_parent,
  transition_not_allowed, not_a_member, agent_cannot_decide, quorum_invalid,
  locked_under_review, hash_mismatch, history_chain_broken, merge_conflict, not_found,
  invalid_setting, item_not_ready, plan_invalid, agent_cannot_delete, not_allowed_to_delete,
  branch_not_offered, not_a_git_repository, git_too_old, issue_gates_differ,
}

model ArtifactRef {
  id:       ArtifactId;
  version:  VersionNumber;
  status:   Status;
  title?:   string;
}

model DecideResult {
  artifact:       ArtifactRef;
  outcome:        "approve" | "return" | "park";
  counted:        boolean;
  quorum_met:     boolean;
  short_roles:    Name[];
  marked_stale:   ArtifactRef[];
}

model ImpactResult {
  would_mark_stale:  StaleMark[];
}

model StaleMark {
  id:       ArtifactId;
  version:  VersionNumber;
  cause:    ArtifactId;
  path:     ArtifactId[];
}

model ShowResult {
  ...ArtifactRef;
  type:          Name;
  owner:         Username;
  content:       string;
  hash:          Sha256;
  hash_matches:  boolean;
  parents:       LinkView[];
  children:      LinkView[];
}

model LinkView {
  type:  LinkType;
  id:    ArtifactId;
}

model TraceResult {
  direction:  "up" | "down";
  chains:     TraceStep[][];
}

/** One step of a chain; link is null on the starting artifact */
model TraceStep {
  id:    ArtifactId;
  link:  LinkType | null;
}

model CoverageResult {
  epics:  EpicCoverage[];
}

model EpicCoverage {
  epic:        ArtifactId;
  assertions:  AssertionCoverage[];
}

model AssertionCoverage {
  id:               ArtifactId;
  verified_by:      ArtifactId[];
  implemented_by:   ArtifactId[];
  gap:              boolean;
  not_implemented:  boolean;
}

model ReadinessResult {
  ready:         boolean;
  stale:         ArtifactId[];
  not_approved:  ArtifactId[];
  unverified:    ArtifactId[];
  parked:        ArtifactId[];
}

model ApprovalRecord {
  approver:       Username;
  role:           Name;
  at:             utcDateTime;
  version:        VersionNumber;
  quorum_policy:  string;
  membership:     Username[];
  evidence:       string[];
  counted:        boolean;
}

model HistoryResult {
  entries:  HistoryEntry[];
}

model CheckResult {
  artifacts_checked:  int32;
  problems:           CheckProblem[];
}

model CheckProblem {
  id:        string;
  code:      string;
  message?:  string;
}

// EP-003 results (DS-008, DS-005 version 4)

model SettingsResult {
  workflow:           ArtifactRef;
  default:            "story" | "epic" | "assertion" | "custom";
  max_changed_lines:  int32;
  exclude:            string[];
}

model IncrementResult {
  increment:   ArtifactRef;
  implements:  ArtifactId[];
  branch:      string;
  follows?:    ArtifactId;
  part:        int32;
  of:          int32;
}

model PlanResult {
  file:         string;
  saved:        boolean;
  increments:   PlanEntry[];
  left_out:     LeftOut[];
  problems:     PlanProblem[];
}

model PlanEntry {
  items:    ArtifactId[];
  split?:   int32;
  created?: ArtifactId[];
}

model LeftOut {
  id:      ArtifactId;
  status:  Status;
}

model PlanProblem {
  rule:   "item_missing" | "item_twice" | "order" | "cycle";
  items:  ArtifactId[];
}

model SizeResult {
  increment?:     ArtifactId;
  part:           int32;
  of:             int32;
  changed_lines:  int32;
  budget:         int32;
  over:           boolean;
  reason?:        string;
  excluded:       FileLines[];
  /** SpecGait's own records on the branch: listed, never counted */
  records:        FileLines[];
  largest:        FileLines[];
  suggested_split: SplitSuggestion[];
}

model FileLines {
  path:     string;
  added:    int32;
  removed:  int32;
}

model SplitSuggestion {
  stories:          ArtifactId[];
  estimated_lines:  int32;
}

model DescribeResult {
  increment:  ArtifactId;
  markdown:   string;
}

model BranchesResult {
  default_branch:  string;
  offered:         OfferedBranch[];
  kept:            KeptBranch[];
  deleted:         string[];
}

model OfferedBranch {
  branch:   string;
  how:      "merged" | "squashed" | "rebased";
  commit:   string;
  authors:  string[];
}

model KeptBranch {
  branch:  string;
  reason:  string;
}

model SyncResult {
  branch:  string;
  pulled:  boolean;
  pruned:  string[];
}

model NewIssueResult {
  issues:  ArtifactRef[];
}

/** test import, test record and test run (OQ-026) */
model TestRecordResult {
  commit:     string;
  source:     "file" | "tool" | "manual" | "llm";
  recorded:   RecordedResult[];
  /** Test names that start with no known SpecGait ID */
  unmatched:  string[];
}

model RecordedResult {
  id:       ArtifactId;
  outcome:  "pass" | "fail" | "skipped";
  tests:    int32;
}
