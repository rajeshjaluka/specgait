---
id: IDEA-007
type: idea
title: Increments from commit trailers
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
addresses: [ST-003-003, ST-003-006]
---

# IDEA-007 Increments from commit trailers

## Approach (Step 2.1)

No INC artifacts: developers add `Implements: ST-003-002` trailers to commits, and SpecGait reads them from the branch to know what a pull request delivers. This is the lightweight pattern many teams use with issue keys in commit messages.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | `git log` on the branch |
| Dependencies | None | git |
| Security | Medium | Trailers can be added or edited by anyone with push rights, with no gate |
| Traceability | Weak | An increment exists only while its commits do; no gate, no history file, no stacks |
| Effort | Low | Smallest option |
| Confidence | High | Well-known pattern |

**Verdict.** Recommend parking. It gives up the gate and history that EP-001 provides for increments, and cannot express stacks (OQ-020). Reconsider as an optional shortcut that fills in an INC's `implements` links from trailers.
