// DS-005: every committed fixture file matches the generated JSON Schema (ADR-003).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { REPO_ROOT } from "./support/fixture-writer.ts";

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats.default(ajv);
ajv.addSchema(JSON.parse(readFileSync(join(REPO_ROOT, "schemas/v1/specgait-v1.schema.json"), "utf8")));
const schema = (name: string) => {
  const validate = ajv.getSchema(`${name}.json`);
  if (!validate) throw new Error(`no schema ${name}`);
  return validate;
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const all = files(join(REPO_ROOT, "fixtures"));

describe("DS-005 schemas", () => {
  it("DS-005 every history line in every fixture is a valid HistoryEntry", () => {
    const validate = schema("HistoryEntry");
    const histories = all.filter((f) => f.endsWith("history.jsonl"));
    expect(histories.length).toBeGreaterThan(0);
    for (const file of histories) {
      for (const line of readFileSync(file, "utf8").trimEnd().split("\n")) {
        expect(validate(JSON.parse(line)), `${file}: ${JSON.stringify(validate.errors)}`).toBe(true);
      }
    }
  });

  it("DS-005 every version file header in every fixture is a valid VersionHeader", () => {
    const validate = schema("VersionHeader");
    for (const file of all.filter((f) => /\/v\d+\.md$/.test(f))) {
      const header = readFileSync(file, "utf8").split("---")[1] ?? "";
      expect(validate(parse(header)), `${file}: ${JSON.stringify(validate.errors)}`).toBe(true);
    }
  });

  it("DS-005 the workflow definitions are valid Workflow documents", () => {
    const validate = schema("Workflow");
    // WF-001's version file starts with its header fields (ADR-005); the definition is the rest of the document.
    const definition = (file: string) => {
      const { id, type, title, version, owner, ...rest } = parse(readFileSync(join(REPO_ROOT, file), "utf8"));
      return rest;
    };
    for (const file of [
      "workflow/wf-001/v4.yaml",
      "workflow/wf-001/v5.yaml",
      "workflow/examples/policy-documents.yaml",
    ]) {
      expect(validate(definition(file)), `${file}: ${JSON.stringify(validate.errors)}`).toBe(true);
    }
  });

  it("DS-005 the ID pattern accepts three-digit and longer numbers and refuses paths", () => {
    const validate = schema("ArtifactId");
    for (const id of ["EP-001", "ST-001-001", "BA-001-001-001", "EV-1000"]) expect(validate(id), id).toBe(true);
    for (const id of ["EP-1", "../EP-001", "EP-001/x", "ep-001"]) expect(validate(id), id).toBe(false);
  });
});
