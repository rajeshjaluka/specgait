---
id: OQ-025
type: open-question
title: Issues that affect artifacts with different gates
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003, IDEA-010, OQ-017]
affects: [BA-003-007-001, BA-003-007-002]
---

# OQ-025 Issues that affect artifacts with different gates

**Question.** An issue takes the gate of the artifact it affects (OQ-017). What if one issue affects artifacts with different gates, for example an assertion (business-user) and an ADR (developer)?

**Options.**

1. **One gate per issue (recommended).** An issue may only affect artifacts that share a gate; `new issue` refuses otherwise and suggests one issue per gate. Each issue has one clear approver group.
2. **Every affected gate approves.** One issue can affect any artifacts and needs the approval of each affected gate's group. One record for one problem, but approval rules get more complex and an issue can wait on several groups.

**Decision.**

**Effect on the spec (added by the Coding Agent).**
