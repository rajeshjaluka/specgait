---
id: IDEA-011
type: idea
title: Shared server that records outcomes on the default branch
version: 1
status: parked
owner: rajeshjaluka
derives_from: [EP-002]
addresses: [ST-002-001, ST-002-002, ST-002-003, ST-002-004, ST-002-005, ST-002-006, ST-002-007, ST-002-008, ST-002-009]
---

# IDEA-011 Shared server that records outcomes on the default branch

## Approach (Step 2.1)

A web server (IDEA-002, built on the Sprint 001 library) keeps one clone of the team's repository and one graph in memory, read from the default branch only.

- **Content still arrives by pull request.** Owners and agents write new versions in their editor, open a pull request, and a developer merges it. The new version lands on the default branch with status `proposed`, so main holds proposed and approved versions side by side, told apart by status.
- **Outcomes go straight to the default branch.** Approve, return with feedback, park, submit, reactivate and confirm are appended to the artifact's history file and committed by the server to main, then pushed. Stale marks from an approval go in the same commit.
- **One write at a time.** One queue in the server; each write takes every waiting outcome, commits once and pushes with a lease. If anyone else moved main, it fetches and re-applies its appends to the new tip (SPK-003).
- **Queue and views** come from the one in-memory graph: queue, version, changes since the baseline, links, coverage, impact preview, gate progress, parked items.
- **Sign-in** with Better Auth or Auth.js on the application's own user table (OQ-009), mapped to FND-003 members. Role permissions live in the workflow definition (WF-001, ADR-005), changed only through its gate.
- **Local mode:** the same server on a developer's clone; outcomes are committed locally and pushed with the developer's own git setup.

**Assumptions.** The server has its own git identity allowed to push to the default branch. Locked versions (BA-002-005-003) mean an owner's pull request does not touch an artifact while it is under review.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | One graph; SPK-001 loads 10,000 artifacts in about 0.1 s |
| Write latency | Meets | SPK-003 S1: 200 outcomes from 10 reviewers in 30 s while a developer also pushed; p95 509 to 823 ms to pushed (local host) |
| Integrity | Meets | SPK-003 S1: 0 lost, 0 duplicated, 0 broken chains over 10,000 history files |
| Dependencies | Medium | HTTP server, sign-in library, MCP SDK (each needs an ADR in Phase 4) |
| Security | Medium to high | A server credential that can push to main. Outcomes skip pull request review, so the server is the only guard on who may record them |
| Policy fit | **Breaks FND-001 and FND-004** | "No direct commits to main" and prohibited action 1 must gain an exception for record-only commits by the server |
| Open pull requests | Con | Main moves with every outcome; in SPK-003 S2, 2 to 4 of 20 open pull requests could no longer use GitHub's merge button (all merged cleanly with the ADR-002 driver) |
| NFR-008 2 s views | Meets | One graph in memory |
| NFR-009 one store | Meets | Only the user table is added |
| NFR-012 shared and local | Meets | Same build both ways |
| Effort | Medium | 9 stories on one graph; no branch handling |
| Confidence | High | Spike measured the riskiest part |

**Pros.** Simplest to build and to reason about: one branch, one graph, every outcome visible to everyone at once. Fast queue. Business users never wait for a merge.

**Cons.** Main holds unapproved versions, so builds and agents must read status, not presence. Needs a foundation change and a strong server credential. Code review of a new version (the content pull request) and the gate decision become two separate steps. More open pull requests need the driver to merge.

**Verdict.** Viable, but parked (Dec 16, 2026): under the owner's review cycle no version may reach the default branch until every role has approved it. Reconsider for teams that review on the default branch.
