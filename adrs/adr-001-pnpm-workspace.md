---
id: ADR-001
type: adr
title: Code layout as a pnpm workspace
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-003]
governed_by: [FND-001]
drivers: [NFR-005, DS-002]
decision: pnpm workspace with packages/core and packages/cli; packages/server added for EP-002
alternatives: [single package]
reversibility: easy
---

# ADR-001 Code layout as a pnpm workspace

## Context

DS-002 defines a TypeScript library API that the command-line tool uses today and the EP-002 server (IDEA-002) will use next. NFR-005 requires that agents can do every operation through that API. In a single package nothing stops the CLI from reaching into internals.

## Decision

One repository, one pnpm workspace:

- `packages/core`: the library. Its `exports` field exposes only the DS-002 API and the types generated from `schemas/` (ADR-003).
- `packages/cli`: the `specgait` command. Depends on `core` through `workspace:*` and may import only what `core` exports.
- `packages/server`: added with EP-002, same rule.
- TypeScript project references build `core` before its users. Vitest and Biome run across the workspace from the root.

```mermaid
flowchart LR
  user[Person or agent] --> cli[packages/cli<br/>specgait command]
  server[packages/server<br/>EP-002, later] -.-> core
  cli --> core[packages/core<br/>DS-002 library API]
  core --> storage[storage module<br/>only code that touches files]
  storage --> files[(artifact folders<br/>vN.md + history.jsonl)]
  core --> schemas[(schemas/v1 JSON Schema<br/>built from TypeSpec)]
  workflow[(workflow/*.yaml)] --> core
  fnd3[(FND-003 approval groups)] --> core
```

## Alternatives considered

- **Single package.** Simplest set-up and easiest to browse, but the API boundary is only a convention, and the split would come anyway when the server arrives (DS-003, decision 1).

## Consequences

- The build fails if the CLI or server uses an internal of `core`, so the DS-002 API is enforced.
- A little more configuration: several `package.json` files, project references, and a fixed build order.
- Each package can later be versioned and published on its own.
- FND-001 version 4 adds `packages/` to the folder list.

## Reversibility

Easy. Packages can be merged into one later by moving folders and imports.
