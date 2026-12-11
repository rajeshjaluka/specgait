import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { SpecGaitError } from "./types.ts";

// The JSON Schema generated from schemas/src/*.tsp (ADR-003).
const SCHEMA_FILE = join(dirname(fileURLToPath(import.meta.url)), "../../../schemas/v1/specgait-v1.schema.json");

let ajv: Ajv2020 | undefined;
const cache = new Map<string, ValidateFunction>();

function validator(name: string): ValidateFunction {
  const cached = cache.get(name);
  if (cached) return cached;
  if (!ajv) {
    ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats.default(ajv);
    ajv.addSchema(JSON.parse(readFileSync(SCHEMA_FILE, "utf8")));
  }
  const found = ajv.getSchema(`${name}.json`);
  if (!found) throw new Error(`Schema ${name} not found in ${SCHEMA_FILE}`);
  cache.set(name, found);
  return found;
}

/** Throws invalid_field naming each field that does not match the schema model. */
export function validate(model: string, value: unknown, where: string): void {
  const check = validator(model);
  if (check(value)) return;
  const fields = (check.errors ?? []).map((e) => ({
    path: `${where}${e.instancePath.replaceAll("/", ".")}`,
    rule:
      e.keyword === "additionalProperties"
        ? `unknown field ${String(e.params.additionalProperty)}`
        : (e.message ?? e.keyword),
  }));
  throw new SpecGaitError(
    "invalid_field",
    `${where} does not match ${model}: ${fields.map((f) => `${f.path} ${f.rule}`).join("; ")}`,
    fields,
  );
}

export function isValid(model: string, value: unknown): boolean {
  return validator(model)(value) === true;
}
