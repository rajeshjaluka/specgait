---
id: IDEA-009
type: idea
title: Branch report from git, aware of squash merges
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
addresses: [ST-003-001]
---

# IDEA-009 Branch report from git, aware of squash merges

## Approach (Step 2.1)

`specgait branches` lists remote branches and decides, with git alone, whether each branch's work is already on the default branch:

1. **Merge commit or fast-forward:** the branch is an ancestor of the default branch.
2. **Squash merge:** build a temporary commit holding the branch's whole change on its merge base and ask `git cherry` whether the default branch has an equivalent patch.
3. **Rebase merge:** every commit of the branch has an equivalent on the default branch (`git cherry`).

Anything else is kept. `specgait branches --delete` deletes the offered ones after the branch's author or a developer confirms (OQ-021), and `specgait sync` switches to the default branch, pulls and prunes.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | SPK-002: 44 branches checked in 0.7 s |
| Dependencies | None | git |
| Security | Low | Deletion only after a person confirms; never for an agent alone |
| Correctness | Meets kill criteria | SPK-002: all 37 squash-merged pull requests of SpecGait's own history found; no unmerged branch offered |
| NFR-015 git only | Meets | No host API |
| Effort | Low | One command and its tests |
| Confidence | High | Measured on real history |

**Verdict.** Recommended. It needs BA-003-001-003, BA-003-001-004 and EV-034 at version 2, because "all commits on the default branch" is never true after a squash merge (see SPK-002).
