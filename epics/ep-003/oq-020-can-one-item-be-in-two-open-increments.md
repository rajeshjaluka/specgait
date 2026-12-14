---
id: OQ-020
type: open-question
title: Can one item be in two open increments
version: 1
status: proposed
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

**Decision.** Waiting for the owner.
