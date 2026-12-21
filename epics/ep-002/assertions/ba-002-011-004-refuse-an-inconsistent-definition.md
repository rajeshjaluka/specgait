---
id: BA-002-011-004
type: assertion
title: Refuse an inconsistent definition
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-002-011]
governed_by: [FND-002]
---

# BA-002-011-004 Refuse an inconsistent definition

Given a workflow definition, when it is checked, then it is refused, naming the problem, if two phases share a name, if a phase has no name or no gate, or if an artifact type's gate names a phase that is not in the list.
