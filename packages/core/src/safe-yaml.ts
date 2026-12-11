import { parseDocument } from "yaml";
import { SpecGaitError } from "./types.ts";

/** Parses YAML from files that may come from other people's branches (DS-004 T-5). */
export function parseYaml(text: string, where: string): unknown {
  let document: ReturnType<typeof parseDocument>;
  try {
    document = parseDocument(text, { customTags: [], prettyErrors: false, uniqueKeys: true });
  } catch (error) {
    throw new SpecGaitError("invalid_field", `${where}: ${(error as Error).message}`, [{ path: where, rule: "yaml" }]);
  }
  const problems = [...document.errors, ...document.warnings];
  if (problems.length > 0) {
    throw new SpecGaitError("invalid_field", `${where}: ${problems[0]?.message}`, [{ path: where, rule: "yaml" }]);
  }
  try {
    return document.toJS({ maxAliasCount: 50 });
  } catch (error) {
    throw new SpecGaitError("invalid_field", `${where}: ${(error as Error).message}`, [{ path: where, rule: "yaml" }]);
  }
}
