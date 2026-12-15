---
id: OQ-024
type: open-question
title: How a stack of increments is stored
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003, IDEA-006, DS-008]
affects: [BA-003-003-004, BA-003-004-005, BA-003-004-006, BA-003-005-005]
---

# OQ-024 How a stack of increments is stored

**Question.** OQ-020 chose stacked increments. How does SpecGait record that increments form a stack?

**Options.**

1. **`part` and `stack` fields on each increment (recommended).** As the approved IDEA-006 describes: part 2 records `part: 2` and `stack: INC-012`. Easy to read in a file; "part n of m" is a direct lookup.
2. **A `follows` link between increments.** Part 2 `follows` part 1. Reuses link history, trace and cycle checks, but part numbers must be worked out by walking the links, and IDEA-006 would need a version 2.

**Decision.**

**Effect on the spec (added by the Coding Agent).**
