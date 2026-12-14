---
id: BA-003-001-004
type: assertion
title: Never offer a branch with unmerged work
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-003-001]
governed_by: [FND-002]
---

# BA-003-001-004 Never offer a branch with unmerged work

Given a branch with any commit that is not on the default branch, when the branch report runs, then that branch is not offered for deletion and the report says how many commits are unmerged.
