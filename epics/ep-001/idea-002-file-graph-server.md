---
id: IDEA-002
type: idea
title: Files plus a local graph server
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-001]
addresses: [ST-001-001, ST-001-002, ST-001-003, ST-001-004, ST-001-005, ST-001-006, ST-001-007]
---

# IDEA-002 Files plus a local graph server

## Approach (Step 2.1)

Same files and library as IDEA-001, plus a long-running local server that keeps the graph in memory, watches the files for changes, and exposes the operations through an API and an MCP server for agents.

**Assumptions.** Needed once a review interface (EP-002) or several agents use the graph at the same time.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | Same numbers as IDEA-001, paid once at start-up |
| Dependencies | Medium | Adds an HTTP server and the MCP TypeScript SDK |
| Security | Medium | A local server needs authentication before it is shared |
| NFR-001 to NFR-006 | Meets | Same store as IDEA-001 |
| Effort | Medium | A thin layer over the IDEA-001 library |
| Confidence | High | Builds on measured IDEA-001 |

**Verdict.** Recommended as the next step after IDEA-001, when EP-002 needs it. Build IDEA-001 so this is a thin layer.
