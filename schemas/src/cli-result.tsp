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
