import "./common.tsp";
using JsonSchema;
namespace SpecGait.V1;

/** A workflow definition, such as the body of WF-001 (workflow/wf-001/vN.yaml, ADR-005) */
@extension("additionalProperties", false)
model Workflow {
  name:            Name;
  schema_version:  1;
  description?:    string;
  types:           Record<ArtifactType>;
  links:           Links;
  root_types:      Name[];
  settings?:       Settings;
}

/** Team settings (DS-008 §1, ADR-005) */
@extension("additionalProperties", false)
model Settings {
  increments?:  IncrementSettings;
  tests?:       TestSettings;
}

/** How SpecGait runs a test tool or an agent and where it reads the report (OQ-026) */
@extension("additionalProperties", false)
model TestSettings {
  run?:    TestRunner;
  agent?:  AgentRunner;
}

@extension("additionalProperties", false)
model TestRunner {
  /** The program and its arguments, run without a shell */
  @minItems(1) command:  string[];
  report:   string;
}

@extension("additionalProperties", false)
model AgentRunner {
  @minItems(1) command:  string[];
  report:   string;
  /** The agent's name, recorded with every result it reports */
  name:     string;
}

@extension("additionalProperties", false)
model IncrementSettings {
  default?:            "story" | "epic" | "assertion" | "custom";
  @minValue(1) max_changed_lines?:  int32;
  exclude?:            string[];
}

@extension("additionalProperties", false)
model ArtifactType {
  prefix:            string;
  id_levels:         1 | 2 | 3;
  numbered_within?:  Name;
  gate:              Gate | GateFromLink;
  folder?:           string;
}

@extension("additionalProperties", false)
model Gate {
  phase:  string;
  group:  Name;
}

/** The gate of the artifacts this one links to, such as an issue's affects targets (ADR-007) */
@extension("additionalProperties", false)
model GateFromLink {
  phase:  string;
  from:   "affects";
}

@extension("additionalProperties", false)
model Links {
  derives_from:  LinkRule;
  verifies:      LinkRule;
  implements:    LinkRule;
  supersedes:    LinkRule;
  caused_by:     LinkRule;
  governed_by:   LinkRule;
  follows?:       LinkRule;
  affects?:       LinkRule;
  shares_cause?:  LinkRule;
}

@extension("additionalProperties", false)
model LinkRule {
  spreads_staleness:  boolean;
  allowed:            AllowedPair[];
}

/** "same" means the source's own type; "*" means any type */
@extension("additionalProperties", false)
model AllowedPair {
  from:  string;
  to:    string[];
}
