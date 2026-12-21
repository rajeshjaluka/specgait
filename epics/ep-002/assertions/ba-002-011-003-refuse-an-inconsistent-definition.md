---
id: BA-002-011-003
type: assertion
title: Refuse an inconsistent definition
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-002-011]
governed_by: [FND-002]
---

# BA-002-011-003 Refuse an inconsistent definition

Given a workflow definition, when it is checked, then it is refused, naming the problem, if a gate names a phase that is not in the list, if a phase or lifecycle step has no name, or if a lifecycle step maps to no SpecGait state.
