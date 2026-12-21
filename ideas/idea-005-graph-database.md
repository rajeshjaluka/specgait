---
id: IDEA-005
type: idea
title: Graph database
version: 1
status: parked
owner: rajeshjaluka
derives_from: [EP-001]
addresses: [ST-001, ST-002, ST-003, ST-004, ST-005, ST-006, ST-007]
---

# IDEA-005 Graph database

## Approach (Step 2.1)

A graph database such as Neo4j stores the artifact graph natively.

**Assumptions.** Very large graphs with complex traversals.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Medium | Separate server |
| Dependencies | High | A database server and its query language |
| Security | Medium | Another service to secure |
| NFR-001 portability | Fails | Not readable without the tool |
| Effort | High | New query language for contributors |
| Confidence | Medium | Overkill at this scale |

**Verdict.** Recommend parking: fails NFR-001 and adds the most dependencies. Reconsider only if traversal becomes the bottleneck.
