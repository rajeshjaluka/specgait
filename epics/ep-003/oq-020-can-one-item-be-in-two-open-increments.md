---
id: OQ-020
type: open-question
title: Can one item be in two open increments
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003]
affects: [BA-003-003-004, BA-003-004-001]
---

# OQ-020 Can one item be in two open increments

**Question.** Can the same story or assertion be implemented by more than one open increment at a time?

**Options.**

1. **Allow with a warning (proposed).** Useful when a large story is split across pull requests; the warning keeps it visible.
2. **Refuse.** Each item in at most one open increment. Simplest to trace, but a big story must first be split into smaller stories.
3. **Allow only for assertions.** A story may span increments only by giving each increment different assertions.

**Decision.** New option (d), stacked increments. A story can span several increments that form an ordered stack: part 1 of 3, 2 of 3, and so on. Each PR in the stack is size-checked on its own. A part may prove some assertions, or none if it's groundwork, and the story counts as delivered only when the last part merges. On GitHub, the stack can map onto its built-in stacked PRs. Unlike the split, it needs no spec change midway.

**Effect on the spec (added by the Coding Agent).** BA-003-003-004 keeps an item in one open stack; BA-003-004-001 allows a stack; new BA-003-004-005 (turn an increment into a stack), BA-003-004-006 (a story is delivered when its last part merges), BA-003-005-005 (each part is size-checked on its own) and EV-045.
