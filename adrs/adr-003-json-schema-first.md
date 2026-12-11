---
id: ADR-003
type: adr
title: TypeSpec as the source of truth, JSON Schema built from it
version: 2
status: approved
owner: rajeshjaluka
derives_from: [DS-003]
governed_by: [FND-001]
drivers: [NFR-001, NFR-005, DS-002]
decision: schemas written in TypeSpec (schemas/src); JSON Schema draft 2020-12 generated into schemas/v1; ajv validates; TypeScript types generated; yaml and commander for parsing
alternatives: [zod schemas with generated JSON Schema]
reversibility: medium
dependencies: [ajv, ajv-formats, yaml, commander, "@typespec/compiler (dev)", "@typespec/json-schema (dev)", json-schema-to-typescript (dev)]
---

# ADR-003 TypeSpec as the source of truth, JSON Schema built from it

## Context

SpecGait is used to build applications in any programming language. Tools written in Python, Java or Go (CI scripts, IDE plugins, agents) must be able to read and validate SpecGait files against the original contract, not a copy exported from TypeScript that may be weaker (DS-003, decision 3).

## Decision

- The formats in DS-002 are written in **TypeSpec** in `schemas/src/*.tsp`: one model per object, one line per field, which reviewers can read. For example:

  ```
  model VersionHeader {
    id:       ArtifactId;
    type:     Name;
    title:    string;
    version:  VersionNumber;
    owner:    Username;
  }
  ```

- **@typespec/compiler** with **@typespec/json-schema** (development only) builds `schemas/v1/specgait-v1.schema.json`, JSON Schema draft 2020-12, which any language can use. The JSON file is never edited by hand; CI rebuilds it and fails if the committed file differs. DS-005 lists the models.
- `packages/core` validates with **ajv** (plus **ajv-formats**) and turns ajv errors into the DS-002 `fields` list.
- TypeScript types are generated from the JSON Schema with **json-schema-to-typescript** (development only), with the same CI check.
- Rules that do not fit one line per field (which fields each history action needs, that an agent never approves) are checked in `packages/core` and covered by Phase 5 tests (DS-005).
- **yaml** parses version headers and workflow definitions, with aliases limited and custom tags off (DS-004, T-5).
- **commander** parses command-line arguments.

FND-001 requires an ADR before any new dependency. This ADR approves exactly the seven listed in the header.

## Alternatives considered

- **zod with generated JSON Schema.** Rules live in TypeScript and the compiler checks every use, but the published schema is an export, and some refinements do not carry over. Better for a TypeScript-only product, which SpecGait is not.
- **Hand-written JSON Schema** (version 1 of this ADR). Language-neutral, but the owner found it too verbose and long for reviewers.
- **Hand-written JSON Schema with a generated readable summary.** Readable, but reviewers would read a copy rather than the source.

## Consequences

- Any language with a JSON Schema validator can check SpecGait files.
- Reviewers read short TypeSpec files; machines read the generated JSON Schema.
- One more development tool (the TypeSpec compiler) in the build.
- Changing a format means a new schema version, which makes format changes deliberate.

## Change log

- Version 2: TypeSpec becomes the source; JSON Schema is generated. The owner chose this at review because hand-written JSON Schema was too hard for reviewers to read.

## Reversibility

Medium. Switching validators is contained in `core`, but the schemas are a published contract.
