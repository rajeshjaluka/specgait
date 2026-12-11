---
id: SPR-001
type: sprint-scope
title: Sprint 001 scope
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-001]
---

# SPR-001 Sprint 001 scope (Step 2.4)

**Commitment.** All of EP-001 (ST-001-001 to ST-001-007), built as IDEA-001: a file-native TypeScript library and command line tool.

**Ranked backlog**, in build order:

| Rank | Story | Why this order |
| --- | --- | --- |
| 1 | ST-001-001 Create and version artifacts | Everything else needs artifacts and versions |
| 2 | ST-001-002 Link artifacts with typed links | Needed for traces and staleness |
| 3 | ST-001-007 Keep an append-only history | Cheapest to build in from the start |
| 4 | ST-001-003 Manage the status lifecycle | Needed before approvals |
| 5 | ST-001-004 Approve versions through gates | Depends on statuses |
| 6 | ST-001-005 Mark downstream artifacts stale | Depends on links and approvals |
| 7 | ST-001-006 Trace and report coverage | Uses everything above |

**Next in line.** IDEA-002 (local graph server) with EP-002 (review and feedback interface), once EP-002 has an approved spec.

**Ideas recommended for parking** (kept, not rejected; you set their status to parked at the gate):

| Idea | Reason | Reconsider when |
| --- | --- | --- |
| IDEA-003 SQLite index | Not needed at the measured scale | Above about 100,000 artifacts |
| IDEA-004 Database first | Gives up the file-native design; not needed for speed | A hosted, multi-team version |
| IDEA-005 Graph database | Fails NFR-001 portability | Traversal becomes the bottleneck |

**Gate.** Phase 2 is approved by the business-and-developer group (per-role quorum 1): one approval file for each role.
