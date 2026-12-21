---
id: IDEA-016
type: idea
title: Tree view of artifact relationships
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
addresses: [ST-004-001, ST-004-003]
---

# IDEA-016 Tree view of artifact relationships

**To be built.** Logged at the owner's request on Dec 21, 2026, then chosen for building the same day, together with flat numbering and type folders (OQ-028): the tree traces the links, so nothing depends on folders. ST-004-003 is its story.

## Approach (Step 2.1)

With flat IDs (ST-004-001), an ID no longer hints at its epic or story, so the relationships need their own view. A tree in the browser and on the command line shows epic, then its stories, then their assertions, with the linked designs, ADRs, evals and increments beside each. An item with several parents appears under each one, marked as shared. The tree can be filtered by sprint, phase and status, and each node shows its lifecycle state.

**Assumptions.** The graph's links are enough to build the tree; no new stored data is needed.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Low | No model calls |
| Compute | Low | A walk of the links already loaded for traces |
| Dependencies | Low | None beyond the web stack chosen for EP-002 |
| Security | Low | Shows only what the viewer may already see (OQ-013) |
| Accuracy risk | Low | Built from the same links as the trace report |
| Spec fit | In the spec | ST-004-003 |
| Effort | Medium | One view in the interface and one CLI command |
| Confidence | Medium | Not measured |

**Pros.** Restores the "which epic and story is this under" view that nested IDs gave, and shows many-to-many relationships that nested IDs never could.

**Cons.** One more view to build and keep fast on large graphs.

**Verdict.** Build it in the same sprint as flat numbering (owner's choice, Dec 21, 2026).
