---
id: BA-003-001-003
type: assertion
title: List merged branches for a person to delete
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-003-001]
governed_by: [FND-002]
---

# BA-003-001-003 List merged branches for a person to delete

Given remote branches whose commits are all already on the default branch, when a person asks for the branch report, then it lists each with the commit where it was merged and offers to delete them; a deletion happens only after the branch's author or a member of the developer group confirms it (OQ-021), and an agent alone can never delete a branch. The report works from git alone (OQ-018).
