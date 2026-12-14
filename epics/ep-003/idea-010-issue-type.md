---
id: IDEA-010
type: idea
title: Issue as a workflow type that takes the gate of what it affects
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
addresses: [ST-003-007]
---

# IDEA-010 Issue as a workflow type that takes the gate of what it affects

## Approach (Step 2.1)

Add an `issue` type (prefix ISS, numbered globally, filed under the affected artifact's epic) to the workflow definition, a new link type `affects` from an issue to the artifact it concerns, and a gate rule `gate: { from: affects }` meaning "the gate group of the affected artifact's type" (OQ-017). Approvals reuse `decide` from Sprint 001 with the group resolved at decision time.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | One extra lookup per decision |
| Dependencies | None new | |
| Security | Low | Same membership checks as every gate |
| Schema changes | Medium | New type, new link type, and a gate that refers to a link (workflow schema and DS-005 version 4, Phase 4) |
| Effort | Low to medium | Mostly schema and one rule in `decide` |
| Confidence | High | Uses the Sprint 001 lifecycle and approvals unchanged |

**Open point for Phase 4.** An issue that affects artifacts with different gates (for example an assertion and an ADR) needs a rule: one group per affected type, or one issue per affected artifact. Proposed: one issue affects artifacts of one gate only.

**Also needed.** The ISS prefix added to FND-001 ID prefixes (a foundation change, tech-lead gate).

**Verdict.** Recommended.
