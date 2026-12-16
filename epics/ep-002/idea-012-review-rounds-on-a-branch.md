---
id: IDEA-012
type: idea
title: Shared server that runs review rounds on a branch and opens the pull request once every role approves
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
addresses: [ST-002-001, ST-002-002, ST-002-003, ST-002-004, ST-002-005, ST-002-006, ST-002-007, ST-002-008, ST-002-009]
---

# IDEA-012 Shared server that runs review rounds on a branch and opens the pull request once every role approves

## Approach (Step 2.1)

The same web server as IDEA-011, but a version under review lives on a review branch, and nothing reaches main until every role in the gate's group has approved it (owner's decisions, Dec 16, 2026).

- **Submitting** pushes a review branch whose history appends `submitted` for the version. No pull request yet. The server fetches all branches and builds each reviewer's queue from the open review branches (SPK-003 S3).
- **Review rounds on the branch.** Every role in the gate's group reviews the same version. Approve, return and park are appended to the history file on the review branch and pushed, one write at a time, with the lease-and-reapply writer measured in SPK-003. The round closes when each role reaches its own quorum of responses (BA-001-004-008 version 2). If anyone returned it, the owner or agent incorporates all the round's feedback into the next version on the same branch and resubmits; the rounds repeat until every role approves.
- **Pull request at the end.** When every role's quorum has approved, a pull request is opened from the review branch, carrying the whole review record in the history files, and merged into main. The agent then starts on the next artifact.
- **Views** show main plus the branch's changes: changes since the baseline, links, coverage and impact are computed on main's graph with the branch's versions laid over it.
- **Sign-in, permissions and local mode** as IDEA-011.

**Assumptions.** One review branch per submission. Opening the pull request needs a host token on the server or the agent's own access. CI runs on pushes to review branches, so tests run every round and not only at the end.

**Left for Phases 3 and 4, with options for the owner:** who merges the final pull request (the server once CI passes, or a developer), where the host token lives, and how merges keep the history merge driver (ADR-002).

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Medium | Queue from 50 open branches on 10,000 artifacts: 1.6 to 1.7 s cold (fetch about 1 s), 58 to 79 ms to refresh one changed branch (SPK-003 S3) |
| Write latency | Meets | SPK-003 S4: 150 outcomes on 50 branches in 30 s, p95 511 to 566 ms (local host), 0 lost, 0 broken chains |
| Integrity | Meets | Same writer as IDEA-011; the driver merged every branch with 0 conflicts (S2) |
| Dependencies | Medium | Same as IDEA-011 |
| Security | Medium | The server pushes to main only to merge a branch whose gate it has checked; every outcome is still inside a reviewable pull request |
| Policy fit | Meets, with one note | Every change still reaches main through a pull request; the pull request is opened after the gate is met, so FND-001 needs one line on what the merge means once the review record is complete |
| NFR-008 2 s views | Meets, with less margin | Cold queue 1.7 s at 50 branches; kept warm by refreshing only changed branches |
| NFR-009 one store | Meets | Only the user table is added |
| NFR-012 shared and local | Meets | Same build both ways |
| Effort | Medium to high | Branch overlay for views, merge at gate, closing a pull request that loses its last item |
| Confidence | Medium to high | Spike measured queue and writes; the branch overlay is new code |

**Pros.** Main holds only approved work, as it does today. Every role reviews the same version and the agent reworks once with all the feedback. One clean pull request per agreed result, with the review record inside it. Business users never see GitHub. Fewer refused merge buttons, because main moves only at gates.

**Cons.** More to build: every view must combine main with a branch. The queue cost grows with the number of open review branches. Server and owner can write to the same branch (the lock and the lease retry cover it). Opening the pull request needs a host token. The Reviewer Agent sees the work only at the end unless it also runs on review branches.

**Verdict.** Chosen by the owner (Dec 16, 2026), with the pull request opened only after every role's quorum has approved.
