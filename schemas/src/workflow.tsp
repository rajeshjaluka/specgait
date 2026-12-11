import "./common.tsp";
using JsonSchema;
namespace SpecGait.V1;

/** A workflow definition such as workflow/software-engineering.yaml */
@extension("additionalProperties", false)
model Workflow {
  name:            Name;
  schema_version:  1;
  description?:    string;
  types:           Record<ArtifactType>;
  links:           Links;
  root_types:      Name[];
}

@extension("additionalProperties", false)
model ArtifactType {
  prefix:            string;
  id_levels:         1 | 2 | 3;
  numbered_within?:  Name;
  gate:              Gate;
  folder?:           string;
}

@extension("additionalProperties", false)
model Gate {
  phase:  string;
  group:  Name;
}

@extension("additionalProperties", false)
model Links {
  derives_from:  LinkRule;
  verifies:      LinkRule;
  implements:    LinkRule;
  supersedes:    LinkRule;
  caused_by:     LinkRule;
  governed_by:   LinkRule;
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
