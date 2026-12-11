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
  quorum_met:     boolean;
  marked_stale?:  ArtifactRef[];
}

model ImpactResult {
  would_mark_stale:  ArtifactRef[];
}

model TraceResult {
  direction:  "up" | "down";
  chains:     ArtifactRef[][];
}

model CoverageResult {
  epics:  EpicCoverage[];
}

model EpicCoverage {
  epic:        ArtifactId;
  assertions:  int32;
  verified:    int32;
  gaps:        ArtifactId[];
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
