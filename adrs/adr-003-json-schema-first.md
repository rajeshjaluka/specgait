---
id: ADR-003
type: adr
title: JSON Schema as the source of truth for file and output formats
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-003]
governed_by: [FND-001]
drivers: [NFR-001, NFR-005, DS-002]
decision: hand-written JSON Schema (draft 2020-12) in schemas/; ajv validates; TypeScript types generated; yaml and commander for parsing
alternatives: [zod schemas with generated JSON Schema]
reversibility: medium
dependencies: [ajv, ajv-formats, yaml, commander, json-schema-to-typescript (dev)]
---

# ADR-003 JSON Schema as the source of truth for file and output formats

## Context

SpecGait is used to build applications in any programming language. Tools written in Python, Java or Go (CI scripts, IDE plugins, agents) must be able to read and validate SpecGait files against the original contract, not a copy exported from TypeScript that may be weaker (DS-003, decision 3).

## Decision

- The formats in DS-002 are defined as JSON Schema (draft 2020-12) files in `schemas/`, versioned in their `$id` (for example `urn:specgait:schema:v1:history-entry`). DS-005 lists them.
- `packages/core` validates with **ajv** (plus **ajv-formats**) and turns ajv errors into the DS-002 `fields` list.
- TypeScript types are generated from the schemas with **json-schema-to-typescript** (development only). CI regenerates them and fails if the committed types differ.
- **yaml** parses version headers and workflow definitions, with aliases limited and custom tags off (DS-004, T-5).
- **commander** parses command-line arguments.

FND-001 requires an ADR before any new dependency. This ADR approves exactly the five listed above.

## Alternatives considered

- **zod with generated JSON Schema.** Rules live in TypeScript and the compiler checks every use, but the published schema is an export, and some refinements do not carry over. Better for a TypeScript-only product, which SpecGait is not.

## Consequences

- Any language with a JSON Schema validator can check SpecGait files.
- Schemas are more verbose than TypeScript to write; the generated types keep the code honest.
- Changing a format means a new schema version, which makes format changes deliberate.

## Reversibility

Medium. Switching validators is contained in `core`, but the schemas are a published contract.
