import "./common.tsp";
using JsonSchema;
namespace SpecGait.V1;

/** One line of history.jsonl. Which fields each action needs is checked by core (DS-005). */
@extension("additionalProperties", false)
model HistoryEntry {
  seq:        VersionNumber;
  at:         utcDateTime;
  actor:      Username;
  kind:       "user" | "agent";
  agent?:     string;
  step?:      string;
  role?:      Name;
  action:     Action;
  version?:   VersionNumber;
  hash?:      Sha256;
  link?:      LinkType;
  target?:    ArtifactId;
  feedback?:       string;
  attachment?:     string;
  reason?:         string;
  cause?:          ArtifactId;
  path?:           ArtifactId[];
  quorum_policy?:  string;
  membership?:     Username[];
  evidence?:       string[];
  counted?:        boolean;
  quorum_met?:     boolean;
  parents?:   Sha256[];
  fork?:      Sha256;
  /** test_recorded (OQ-026): the result, where it came from, the commit tested and the tool or agent that ran it */
  outcome?:   "pass" | "fail" | "skipped";
  source?:    "file" | "tool" | "manual" | "llm";
  @pattern("^[0-9a-f]{7,64}$") commit?: string;
  runner?:    string;
  tests?:     int32;
  prev:       Sha256 | null;
}

enum Action {
  created, saved, linked, unlinked, submitted, approved, returned, parked,
  reactivated, marked_stale, confirmed, superseded, feedback_addressed, merged,
  reason_recorded, test_recorded,
}
