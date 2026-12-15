---
id: OQ-024
type: open-question
title: How a stack of increments is stored
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003, IDEA-006, DS-008]
affects: [BA-003-003-004, BA-003-004-005, BA-003-004-006, BA-003-005-005]
---

# OQ-024 How a stack of increments is stored

**Question.** OQ-020 chose stacked increments: one story split across several pull requests, each its own increment, delivered only when the last part merges (BA-003-004-006), with an item in at most one open stack (BA-003-003-004). How does SpecGait record that increments form a stack?

**Context.** In SpecGait, a saved version file never changes; status and links live in the history file. A split (BA-003-004-005) usually happens while an increment is open or under review, when a saved version cannot be edited.

**Options.**

1. **`part` and `stack` fields on each increment.** Part 2 records `part: 2` and `stack: INC-012`.
   - Pros: matches the approved IDEA-006; each file says which part it is; "all parts" and "is this the last part" are direct lookups.
   - Cons: the fields are in the version file, so a split needs a new version, which is refused while the increment is under review. No link history (who split it, when), trace, cycle or uniqueness checks for free: duplicate or missing part numbers need their own checks. Inserting or reordering a part renumbers every later part across several files, which can conflict on parallel branches. If part 1 is abandoned, the other parts point to a missing stack.
2. **A `follows` link between increments.** Part 2 `follows` part 1.
   - Pros: a split is a new history entry, allowed at any status, touching no version. Reuses link history, trace and cycle checks. Inserting a part changes two links. Mirrors how stacked branches are built, each on the one before.
   - Cons: part numbers are worked out by walking the chain. Needs a new rule so a stack stays one straight line (at most one increment follows each part). The stack has no name of its own beyond its first increment. Needs a new link type and IDEA-006 version 2. Must not be confused with build order between items.
3. **The `follows` link, with "part n of m" worked out by SpecGait and never stored.** Option 2's benefits; `specgait show`, reports and the browser still display "part 2 of 3". The number is not visible when reading the raw files.
4. **A separate stack artifact** (for example STK-001) listing its parts in order; each increment links to it.
   - Pros: one place to read and reorder; the stack has a name and history of its own.
   - Cons: a new artifact type with its own schema, rules, ID prefix and gate; the heaviest option.

**Recommended (Coding Agent).** Option 3: splitting during review, recorded in history, matters more than seeing the part number in the file.

**Decision.** Option 3.

**Effect on the spec (added by the Coding Agent).** A new link type `follows`, from an increment to the increment it builds on; it does not spread staleness, and each increment may have at most one increment following it, so a stack is one straight line. "Part n of m" is worked out by SpecGait and shown by `show`, reports, `increment size` and `increment describe`. IDEA-006 needs version 2 (a `follows` link instead of `part` and `stack` fields), and DS-008 version 2 updates its stack rules. BA-003-003-004, BA-003-004-005, BA-003-004-006 and BA-003-005-005 hold as written.
