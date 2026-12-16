---
id: IDEA-012
type: idea
title: Shared server that records outcomes on each pull request's branch and merges it at the gate
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
addresses: [ST-002-001, ST-002-002, ST-002-003, ST-002-004, ST-002-005, ST-002-006, ST-002-007, ST-002-008, ST-002-009]
---

# IDEA-012 Shared server that records outcomes on each pull request's branch and merges it at the gate

## Approach (Step 2.1)

The same web server as IDEA-011, but a version under review lives on its pull request's branch until its gate is met, as SpecGait's own work does today.

- **Submitting** is a pull request whose branch appends `submitted` to the artifact's history. The server fetches all branches and builds each reviewer's queue from the open branches (SPK-003 S3).
- **Outcomes go to that branch.** Approve, return and park are appended to the history file on the pull request's branch and pushed, one write at a time, with the same lease-and-reapply writer as IDEA-011. Feedback stays on the branch for the owner to rework.
- **The gate merges.** When the quorum is met, the server merges the branch into main itself, where the ADR-002 history driver runs, as a merge commit so GitHub marks the pull request merged without a host token. Merging stays the approval (lesson L-001); the server presses the button for the business user.
- **Views** show main plus the branch's changes: changes since the baseline, links, coverage and impact are computed on main's graph with the branch's versions laid over it.
- **Sign-in, permissions and local mode** as IDEA-011.

**Assumptions.** One pull request per submission. The server's git identity may push to the default branch only to merge a branch whose gate is met. SpecGait's own repository would switch from squash merges to merge commits for gated pull requests.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Medium | Queue from 50 open branches on 10,000 artifacts: 1.6 to 1.7 s cold (fetch about 1 s), 58 to 79 ms to refresh one changed branch (SPK-003 S3) |
| Write latency | Meets | SPK-003 S4: 150 outcomes on 50 branches in 30 s, p95 511 to 566 ms (local host), 0 lost, 0 broken chains |
| Integrity | Meets | Same writer as IDEA-011; the driver merged every branch with 0 conflicts (S2) |
| Dependencies | Medium | Same as IDEA-011 |
| Security | Medium | The server pushes to main only to merge a branch whose gate it has checked; every outcome is still inside a reviewable pull request |
| Policy fit | Meets, with one note | Every change still goes through a pull request and merging is the approval; FND-001 needs one line saying the server may perform the merge at a met gate |
| NFR-008 2 s views | Meets, with less margin | Cold queue 1.7 s at 50 branches; kept warm by refreshing only changed branches |
| NFR-009 one store | Meets | Only the user table is added |
| NFR-012 shared and local | Meets | Same build both ways |
| Effort | Medium to high | Branch overlay for views, merge at gate, closing a pull request that loses its last item |
| Confidence | Medium to high | Spike measured queue and writes; the branch overlay is new code |

**Pros.** Main holds only approved work, as it does today. The gate decision and the code review sit in the same pull request, with CI and the Reviewer Agent on it. Keeps "merging is the approval" without business users ever seeing GitHub. Fewer refused merge buttons, because main moves only at gates.

**Cons.** More to build: every view must combine main with a branch. The queue cost grows with the number of open branches. Server and owner can write to the same branch (the lock and the lease retry cover it). Merge commits instead of squash merges for gated work. The server still needs a credential that can push to main.

**Verdict.** Recommended. It fits the constitution and the way SpecGait already works, at a moderate extra build cost.
