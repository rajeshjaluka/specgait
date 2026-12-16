---
id: IDEA-013
type: idea
title: Use the git host's pull request reviews as the interface
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
addresses: [ST-002-001, ST-002-002, ST-002-003, ST-002-004, ST-002-005]
---

# IDEA-013 Use the git host's pull request reviews as the interface

## Approach (Step 2.1)

The baseline with the least new code: no SpecGait web interface. Reviewers approve or request changes in GitHub's pull request review. A GitHub Action turns each review into a history entry on the branch, and a check posts the impact preview, coverage and gate progress as a pull request comment. A review queue is GitHub's "review requested" list.

**Assumptions.** Every reviewer has a GitHub account with access to the repository.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | Runs in CI |
| Dependencies | High | Tied to GitHub's API and Actions; other hosts need their own version |
| Security | Medium | Action token with write access; reviews can be dismissed or edited on GitHub |
| Policy fit | **Breaks decisions** | Business users must use GitHub (OQ-010, NFR-012); sign-in is GitHub's, not the application's own user store (OQ-009); anyone with repository access sees every file, so role permissions (OQ-013, ST-002-009) cannot work |
| Stories covered | 5 of 9 | No parked-item browsing with reactivation, no revisit preview before editing, no SpecGait sign-in, no role permissions |
| Effort | Low | An Action and a comment template |
| Confidence | High | Well-known pattern |

**Pros.** Least to build and run. Developers already know the screens. No server to host.

**Cons.** Business users would have to learn GitHub. Contradicts three of RJ's decisions (OQ-009, OQ-010, OQ-013). Ties SpecGait to one host.

**Verdict.** Recommend parking. Reconsider as a convenience for developers: a check that shows the same gate progress on the pull request, next to the interface.
