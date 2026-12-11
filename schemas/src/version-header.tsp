import "./common.tsp";
using JsonSchema;
namespace SpecGait.V1;

/** Front matter of an immutable version file vN.md. Status and links live in history.jsonl. */
@extension("additionalProperties", false)
model VersionHeader {
  id:       ArtifactId;
  type:     Name;
  title:    string;
  version:  VersionNumber;
  owner:    Username;
}
