---
id: ADR-008
type: adr
title: sax for reading JUnit XML test reports
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [OQ-026, ST-003-006]
governed_by: [FND-001, FND-004]
drivers: [BA-003-006-002, EV-044]
decision: read JUnit XML test reports with sax 1.8.1 in strict mode, pinned exactly, typed by a local declaration file
alternatives: [fast-xml-parser, saxes, "@xmldom/xmldom", txml, a hand-written parser]
reversibility: high
dependencies: [sax]
---

# ADR-008 sax for reading JUnit XML test reports

## Context

The owner chose option C of OQ-026 question 3: read JSON test reports now, and JUnit XML through a dependency chosen in a new ADR in this story. FND-001 forbids a new dependency without an approved ADR. Node has no built-in XML parser.

A JUnit report needs very little from a parser: the `name` of each `<testcase>` and whether it has a `<failure>`, `<error>` or `<skipped>` child. Reports come from CI tools and agents, so the parser must not expand external entities (XXE) and must cope with large files.

## Decision

Use **sax 1.8.1**, pinned exactly in `packages/core`, in strict mode, in `packages/core/src/results.ts` only.

- Streaming: reads tags as events and never builds a tree, so a large report stays cheap.
- No dependencies of its own, so it adds one package to the install, not a tree.
- It does not fetch or expand external entities. An undeclared entity such as `&x;` is refused as malformed XML (tested in `results.test.ts`).
- Licence BlueOak-1.0.0, a permissive licence.
- Its types are declared locally in `packages/core/src/sax.d.ts` (only what we call), so `@types/sax` is not added as a second dependency.
- Reports over 50 MB are refused before parsing.

## Alternatives considered

| Option | Pros | Cons |
| --- | --- | --- |
| **sax (chosen)** | Zero dependencies; streaming; long-lived and widely used; no external entities | Callback API; types not bundled (declared locally) |
| fast-xml-parser 5 | Fast; bundled types; builds an object directly | Six dependencies of its own; builds the whole tree in memory |
| saxes | A maintained sax fork with bundled types, stricter XML conformance | Depends on `xmlchars`, so two packages; stricter than we need |
| @xmldom/xmldom | Full DOM, familiar API; no dependencies | Builds a whole DOM in memory, more than a report needs; several past security fixes |
| txml | Very small and fast | Lenient by design, so malformed reports may pass unnoticed; little use |
| A hand-written parser | No dependency | Easy to get wrong on CDATA, comments, escapes and attributes; we would own its bugs |

## Consequences

- `packages/core/package.json` adds `"sax": "1.8.1"`. The DS-004 T-10 test, which lists the approved dependencies, adds `sax` and names this ADR. The DS-004 T-10 mitigation ("the seven approved in ADR-003") now also covers this ADR; DS-004 gets the wording in its next version.
- If the owner prefers another option above, only `parseJunit` in `results.ts` and its declaration change.

## Reversibility

High. One function uses the parser.
