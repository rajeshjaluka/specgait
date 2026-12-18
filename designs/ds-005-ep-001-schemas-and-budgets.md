---
id: DS-005
type: design
title: SpecGait schemas and budgets
version: 6
status: proposed
owner: rajeshjaluka
derives_from: [DS-002, ADR-003, ADR-004, DS-008, ADR-005, ADR-006, ADR-007, ADR-008, OQ-026]
governed_by: [FND-001, FND-004]
---

# DS-005 SpecGait schemas and budgets (Step 4.5)

## Schemas

Written in TypeSpec under ADR-003 version 2: read the `.tsp` files to review. `schemas/v1/specgait-v1.schema.json` is generated from them (JSON Schema draft 2020-12) for tools in any language, and is never edited by hand.

| File to review | Models | From |
| --- | --- | --- |
| `schemas/src/common.tsp` | `ArtifactId` (also blocks path traversal, DS-004 T-6), `Username`, `Sha256`, `Name`, `VersionNumber`, statuses, link types | FND-001, DS-002 |
| `schemas/src/version-header.tsp` | `VersionHeader`: header of a `vN.md` version file | DS-002 §1 |
| `schemas/src/history-entry.tsp` | `HistoryEntry` and `Action`: one `history.jsonl` line, including `merged` | DS-002 §1, ADR-002 |
| `schemas/src/workflow.tsp` | `Workflow`, `ArtifactType`, `Gate`, `Links`, `LinkRule`, `AllowedPair` | DS-002 §2 |
| `schemas/src/cli-result.tsp` | `CliResult`, `CliError`, `ErrorCode`, and the result of each command | DS-002 §5 |

Rebuild with `tsp compile schemas/src/main.tsp --config schemas/tspconfig.yaml`; Phase 6 adds this as `pnpm build:schemas` with a CI check that the generated file is current.

**Rules checked in `packages/core`, not in the schema** (each gets a Phase 5 test):

- Which fields each history action needs: `created` and `saved` need `version` and `hash`; `linked` and `unlinked` need `link` and `target`; `returned` needs `feedback`; `parked` needs `reason`; `marked_stale` needs `cause`; `merged` needs two `parents` and a `fork`. `reason_recorded` needs `reason` (why an increment may exceed its review-size budget, BA-003-005-004). `test_recorded` needs `outcome`, `source`, `commit` and `tests`, and `runner` when the source is `tool` or `llm` (OQ-026). An `approved`, `returned` or `parked` vote records `counted` (whether it counted towards the quorum) and, on the vote that completed the quorum, `quorum_met: true`. Only a vote with `quorum_met: true` changes the status when history is replayed. An owner parking their own draft records `quorum_met: true` because no group vote is needed. The tally is recomputed only when a new vote is recorded, never on load: it counts each member's latest vote since the version was submitted (a later vote replaces an earlier one), against the group as it is at that moment. Once a version is approved it is the baseline, and a change of mind needs a new version.
- `approved`, `returned`, `parked` and `confirmed` are never `kind: agent`, and need a `role`. An agent entry needs `agent`.
- A `--json` result has `result` when `ok` is true and `error` when it is false.
- Cycles, quorum, allowed link pairs between real artifacts, and the hash chain.
- EP-003 (version 4): at most one increment `follows` any increment, and each follows at most one; all of one issue's `affects` targets share a gate; an issue's gate is resolved from its `affects` targets when a vote is recorded; settings values (DS-008 §1); and ref names checked by `git check-ref-format` before any git call (ADR-006).

**Workflow definitions:**

- `workflow/software-engineering.yaml`: this repository's workflow. Root types are foundation, epic and signal (OQ-006); staleness spreads through derives_from, verifies, implements and governed_by (OQ-005); gates follow FND-003.
- `workflow/examples/policy-documents.yaml`: a non-software workflow (authoring company policies). It validates against the same schema with no software terms in the core, which is the response to EP-001 risk R-2. Phase 5 runs the core against it as a test.

**Versioning.** A breaking change to a format creates `schemas/v2/`. The tool reads every version it knows, and writes the newest.

**EP-003 additions (version 4):** `common.tsp` adds the link types `follows`, `affects` and `shares_cause`; `workflow.tsp` adds `Settings` and `IncrementSettings`, optional `follows`, `affects` and `shares_cause` link rules, and `GateFromLink` (`{ phase, from: "affects" }`); `cli-result.tsp` adds the EP-003 error codes and the results `SettingsResult`, `IncrementResult`, `PlanResult`, `SizeResult`, `DescribeResult`, `BranchesResult`, `SyncResult` and `NewIssueResult`. All additions are optional or new, so every version 1 file stays valid and the format stays `v1`. The repository's workflow file gains the `issue` type and the new links in the increments for ST-003-002 and ST-003-007, with the core support they need.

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

EP-003 budgets (version 4), for a repository the size of SpecGait's own (about 50 branches, a 5,000-line change in 500 files):

| Component | Budget | Measured | Notes |
| --- | --- | --- | --- |
| `increment size`, end to end | 5,000 ms | `git diff --numstat` well under 1 s (IDEA-006 estimate) | NFR-014; Phase 5 measures it |
| `branches` report, 50 branches | 3,000 ms | 44 branches in 0.7 s (SPK-002) | |
| `increment plan` for one sprint | 2,000 ms | not measured | Load plus a topological sort of at most a sprint's items |

Phase 6 adds a benchmark to CI that fails if any end-to-end figure passes its budget. ADR-004 is revisited if load time passes 700 ms.

## Change log

- Version 2 (Phase 5, writing the tests): `ArtifactId` allows numbers longer than three digits (EV-1000 onwards). `HistoryEntry` adds `attachment` (BA-001-004-008), `path` (BA-001-005-002), and `quorum_policy`, `membership` and `evidence` on approvals (BA-001-004-007). The command results add `ShowResult`, `StaleMark`, `TraceStep`, per-assertion `AssertionCoverage`, `ReadinessResult` and `ApprovalRecord`, and `DecideResult` adds `counted` and `short_roles`; the version 1 shapes could not express what BA-001-004-004, BA-001-004-009, BA-001-006-001, BA-001-006-003 and BA-001-006-004 require. The workflow definition gives increments, releases and signals a folder, puts an epic's folder at `epics/ep-NNN`, and lets an ADR derive from an assertion (needed by EV-001). In JSON output fields are snake_case; the TypeScript library uses camelCase.
- Version 3 (Phase 6, ST-001-003): `HistoryEntry` adds `counted` and `quorum_met` on review votes, so status is a pure replay of history and each decision stays fixed under the group membership in force when it was made (BA-001-004-007). The owner chose this option on 2026-12-11. Recomputing quorum from FND-003 on every load was rejected because a later membership change could flip past approvals. The test fixtures add `counted: true, quorum_met: true` to their approvals; no test was removed or weakened.
- Version 4 (Phase 4, EP-003): the schema additions and rules above for team settings, stacks (`follows`), issues (`affects`, `shares_cause`, a gate taken from what an issue affects) and the EP-003 command results; EP-003 budgets. From OQ-022 to OQ-025 and ADR-005 to ADR-007.
- Version 5 (Phase 6, ST-003-005): `HistoryEntry` adds the action `reason_recorded` with `reason`, so a reason for exceeding the review-size budget is recorded in history and can be given during review. The owner chose this option on Dec 17, 2026, over saving a new increment version or a side file. `SizeResult` adds `records`: SpecGait's own artifact files on the branch, listed but never counted towards the budget (the owner's choice on Dec 17, 2026, over counting them or counting only version files).
- Version 6 (Phase 6, ST-003-006): `HistoryEntry` adds the action `test_recorded` with `outcome` (pass, fail or skipped), `source` (file, tool, manual or llm), `commit` (the commit tested), `runner` (the test command or the agent's name) and `tests` (how many tests carried the ID). The workflow `settings` adds `tests.run` (`command`, a list run without a shell, and `report`) and `tests.agent` (the same plus `name`). The command results add `TestRecordResult`. From the owner's decisions on OQ-026 on Dec 17, 2026, and ADR-008.
