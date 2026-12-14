---
id: IDEA-008
type: idea
title: Delegate stacks to an existing stacking tool
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
addresses: [ST-003-004]
---

# IDEA-008 Delegate stacks to an existing stacking tool

## Approach (Step 2.1)

Use an existing tool for stacked branches, such as GitHub's built-in stacked pull requests (`gh stack`), Graphite, or git-branchless, and have SpecGait only record which INC each part is.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Dependencies | High | A host feature or a third-party tool; needs an ADR (FND-001) |
| NFR-015 git only | Fails for host tools | GitHub stacks and Graphite need GitHub; git-branchless is git-only but adds a dependency every team must install |
| Effort | Low to medium | Rebasing a stack is done by the tool |
| Confidence | Medium | Tools change quickly; GitHub's feature became generally available in October 2026 |

**Verdict.** Recommend parking. It conflicts with OQ-018 (git only). Reconsider with host support, as an optional mapping of SpecGait stacks onto a host's stacks.
