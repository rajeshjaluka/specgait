---
id: OQ-017
type: open-question
title: How issues are modelled
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
affects: [BA-003-003-001]
---

# OQ-017 How issues are modelled

**Question.** How is an "issue" (a bug report or small fix) represented so an increment can implement it?

**Options.**

1. **Use existing types (proposed).** An open question, a production signal (SIG) or an assertion covers it. No new type; a bug becomes a new or changed assertion.
2. **Add a defect type.** A new DEF type with its own gate. Clearer for teams used to bug trackers, but one more type and gate.
3. **Both.** Existing types by default, with an optional defect type a team can turn on.

**Decision.** Add an artifact of type "issue" for traceability of changes to requirements, test cases, and specifications. The gates would be same as any other change. 

**Effect on the spec (added by the Coding Agent).** New story ST-003-007 with BA-003-007-001 to BA-003-007-004 and EV-046. An issue is an artifact type of its own; it links to the artifact it concerns with `affects` and goes through that artifact's lifecycle and gate group. Adding the type to the workflow definition is part of the build.
