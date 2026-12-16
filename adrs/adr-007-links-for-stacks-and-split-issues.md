---
id: ADR-007
type: adr
title: Links for stacks of increments and for issues split by gate
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [OQ-024, OQ-025, IDEA-010, DS-008]
governed_by: [FND-001, FND-003]
drivers: [BA-003-003-004, BA-003-004-005, BA-003-004-006, BA-003-005-005, BA-003-007-001, BA-003-007-002]
decision: stacks use a follows link with part numbers computed; issues use an affects link, take their gate from what they affect, and are split one per gate and joined by a shares_cause link, in one issue policy module
alternatives: [part and stack fields, a stack artifact, every gate approves one issue, one gate accepts the problem]
reversibility: medium
---

# ADR-007 Links for stacks of increments and for issues split by gate

## Context

The owner chose option 3 of OQ-024 (a `follows` link, part numbers worked out by SpecGait) and, for OQ-025, option 4 (split automatically, one issue per gate) with option D (fixed now, built to become a setting later). Version files never change, so anything that changes during review must live in history as a link.

## Decision

**Three new link types** in the workflow definition, none of which spreads staleness:

| Link | From, to | Rules |
| --- | --- | --- |
| `follows` | increment to increment | At most one increment may follow any increment, and an increment follows at most one, so a stack is one straight line; no cycles |
| `affects` | issue to any type except issue | All of one issue's `affects` targets share one gate |
| `shares_cause` | issue to issue | Joins issues split from one problem; recorded on the newer issue |

**Stacks.** Part 1 is the increment that follows nothing and is followed by something. "Part n of m" is computed by walking the chain and is never stored. Coverage and readiness count a story as implemented only when every increment in its stack is merged (BA-003-004-006).

**Issue gates.** The `issue` type's gate is `{ from: affects }`: the gate of the type of the artifacts it affects, resolved when a vote is recorded (OQ-017).

**Issue policy module.** One module in `packages/core` decides how a new issue's `affects` targets become issues: today it groups targets by gate and creates one issue per group, each joined to the first by `shares_cause` (BA-003-007-001 version 2). A team setting can replace the policy later without touching `new issue` or `decide`. The policy "the strictest gate decides" is never offered.

## Alternatives considered

- **`part` and `stack` fields.** In immutable version files, so a split during review would be refused (OQ-024).
- **A stack artifact.** A new type, schema and gate for little gain.
- **Every gate approves one issue.** A new composite approval rule; the slowest group holds the issue.
- **One gate accepts the problem.** Would reverse OQ-017.

## Consequences

- Workflow schema: `Links` gains optional `follows`, `affects` and `shares_cause`; `Gate` may be `{ phase, from: "affects" }` (DS-005 version 4).
- IDEA-006 version 3 and DS-008 version 2 replace `part` and `stack` with `follows`.

## Reversibility

Medium. Links can be converted to fields by a migration, but history would show the conversion.
