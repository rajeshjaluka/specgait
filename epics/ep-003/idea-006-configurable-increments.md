---
id: IDEA-006
type: idea
title: Increments as SpecGait artifacts, with stacks and a size check
version: 3
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
addresses: [ST-003-002, ST-003-003, ST-003-004, ST-003-005, ST-003-006]
---

# IDEA-006 Increments as SpecGait artifacts, with stacks and a size check

## Approach (Step 2.1)

An increment (INC) is already an artifact type in EP-001 and links to what it delivers with `implements`. This idea builds EP-003 on it, in the existing library and command line, with git alone (OQ-018).

- **Team settings** in the workflow definition: `increments.default` (story, epic, assertion or custom), `increments.max_changed_lines` and `increments.exclude` (OQ-019 default: lock files and paths marked `linguist-generated` in `.gitattributes`).
- **`specgait increment new --implements ...`** creates an INC from chosen items; **`increment plan <SPR-ID>`** proposes one INC per grouping unit, ordered by a topological sort of the links between their items; **`increment split <INC-ID>`** turns an INC into a stack (OQ-020).
- **Stacks:** each part is its own INC that `follows` the part before it; "part n of m" is worked out by SpecGait and never stored (OQ-024, version 3). Coverage counts a story as implemented once the last part is merged.
- **Size check:** `specgait increment size` runs `git diff --numstat` from the merge base, drops excluded paths (`git check-attr`), and warns over budget (OQ-016). CI runs it on every push.
- **Description:** `specgait increment describe` prints the PR body from the INC, the repository's template headings, the verifying tests and their results, and the size result.

**Assumptions.** Teams keep using the library and command line from Sprint 001; a pull request maps to one branch and one INC.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | `git diff --numstat` and a topological sort over at most a sprint's items; Sprint 001 graph operations take under 1 s on 9,910 artifacts |
| Dependencies | None new | git, and the Sprint 001 stack (ADR-003) |
| Security | Low | Reads git only; no host token (NFR-013) |
| NFR-013 no stored credentials | Meets | No host access |
| NFR-014 size check under 5 s | Meets (estimate) | `git diff --numstat` on 5,000 lines in 500 files is well under a second; to be measured in Phase 5 |
| NFR-015 git only | Meets | No host API |
| Schema changes | Medium | Team settings and a `follows` link between increments (DS-005 version 4, ADR-007) |
| Effort | Medium | About 5 stories of library and command-line work |
| Confidence | High | Builds on the tested Sprint 001 core |

**Verdict.** Recommended.
