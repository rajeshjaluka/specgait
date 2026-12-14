---
id: OQ-019
type: open-question
title: What the size count excludes by default
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
affects: [BA-003-002-003, BA-003-005-001]
---

# OQ-019 What the size count excludes by default

**Question.** Which paths are excluded from the changed-line count before a team changes anything?

**Options.**

1. **Lock files and generated folders (proposed).** Exclude lock files and paths marked generated in `.gitattributes` (`linguist-generated`). Predictable, uses a standard marker.
2. **Nothing.** Every line counts until the team lists exclusions. Simplest, but noisy for teams with generated code.
3. **Lock files, generated, fixtures and snapshots.** Broadest default, risks hiding test data a reviewer should read.

**Decision.** Lock files and generated folders. 

**Effect on the spec (added by the Coding Agent).** BA-003-005-001 and EV-042 use this default; teams can change it in their settings (BA-003-002-003).
