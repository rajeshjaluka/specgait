---
id: BA-094
type: assertion
title: List merged branches for a person to delete
version: 2
status: approved
owner: rajeshjaluka
former_ids: [BA-003-001-003]
derives_from: [ST-019]
governed_by: [FND-002]
---

# BA-094 List merged branches for a person to delete

Given remote branches whose changes are already on the default branch, whether they were merged, squashed or rebased, when a person asks for the branch report, then it lists each with the commit on the default branch that holds its change and offers to delete them; a deletion happens only after the branch's author or a member of the developer group confirms it (OQ-021), and an agent alone can never delete a branch. The report works from git alone (OQ-018).

*Version 2 (Phase 2, SPK-002): "whose commits are all on the default branch" never holds after a squash merge, which is how SpecGait's own pull requests are merged.*
