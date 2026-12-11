---
id: DS-005
type: design
title: EP-001 schemas and budgets
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-002, ADR-003, ADR-004]
governed_by: [FND-001, FND-004]
---

# DS-005 EP-001 schemas and budgets (Step 4.5)

## Schemas

Machine-readable contracts, JSON Schema draft 2020-12, the source of truth under ADR-003. Every file validates with ajv today.

| File | `$id` | Defines | From |
| --- | --- | --- | --- |
| `schemas/v1/version-header.schema.json` | `urn:specgait:schema:v1:version-header` | Header of a `vN.md` version file; the ID pattern (also blocks path traversal, DS-004 T-6) | DS-002 §1 |
| `schemas/v1/history-entry.schema.json` | `urn:specgait:schema:v1:history-entry` | One `history.jsonl` line, the fields each action needs, the `merged` entry, and the rule that approve, return, park and confirm entries are never `kind: agent` | DS-002 §1, ADR-002 |
| `schemas/v1/workflow.schema.json` | `urn:specgait:schema:v1:workflow` | A workflow definition: types, ID levels, gates, allowed link pairs, which links spread staleness, root types | DS-002 §2 |
| `schemas/v1/cli-result.schema.json` | `urn:specgait:schema:v1:cli-result` | The `--json` envelope, error codes and `fields`, and result shapes per command | DS-002 §5 |

Rules a schema cannot express (cycles, quorum, allowed link pairs between real artifacts, the hash chain) are checked by `packages/core` and covered by the Phase 5 tests.

**Workflow definitions:**

- `workflow/software-engineering.yaml`: this repository's workflow. Root types are foundation, epic and signal (OQ-006); staleness spreads through derives_from, verifies, implements and governed_by (OQ-005); gates follow FND-003.
- `workflow/examples/policy-documents.yaml`: a non-software workflow (authoring company policies). It validates against the same schema with no software terms in the core, which is the response to EP-001 risk R-2. Phase 5 runs the core against it as a test.

**Versioning.** A breaking change to a format creates `schemas/v2/`. The tool reads every version it knows, and writes the newest.

## Budgets

EP-001 makes no model calls, so its runtime token and money cost is zero. Build-time agent work stays within FND-004 (200,000 tokens per step, 5,000,000 per epic).

Latency budgets, for 10,000 artifacts and 50,000 links on a developer laptop, with SPK-001's measurements:

| Component | Budget | SPK-001 measured | Notes |
| --- | --- | --- | --- |
| CLI start-up (Node, load packages) | 300 ms | not measured | Phase 6 measures it |
| `openRepo`: read, hash and validate every artifact | 700 ms | 64 to 116 ms (without schema validation) | Schema validation is new; budget leaves room for it |
| Replay histories into the graph | 500 ms | included above | |
| Stale propagation | 500 ms | 3 ms | |
| Writing stale entries | 1,000 ms | 79 ms for 3,825 files | |
| Trace, coverage or readiness query | 200 ms | not measured | Graph walk in memory |
| **Approve with stale propagation, end to end** | **3,000 ms** | | Fits NFR-003, under 5 s |
| **Trace, end to end** (start-up, load, replay, query) | **1,700 ms** | | Fits NFR-004, under 2 s |

Phase 6 adds a benchmark to CI that fails if any end-to-end figure passes its budget. ADR-004 is revisited if load time passes 700 ms.
