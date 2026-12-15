---
id: OQ-023
type: open-question
title: How SpecGait talks to git
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003, DS-008, SPK-002]
affects: [BA-003-001-003, BA-003-001-004, BA-003-001-005, BA-003-005-001]
---

# OQ-023 How SpecGait talks to git

**Question.** The branch report, `sync` and the size check all read git. How should the library call it?

**Options.**

1. **Run the `git` command (recommended).** No new dependency (NFR-015, ADR-003). SPK-002 measured squash detection this way: 37 of 37 found, 44 branches in 0.7 s. Needs git installed, which the workflow already requires.
2. **Use the isomorphic-git library.** Pure JavaScript, no git install needed. Adds a dependency that needs an ADR, and it has no equivalent of `git cherry`, so squash detection would have to be rebuilt and re-measured.

**Decision.**

**Effect on the spec (added by the Coding Agent).**
