---
id: BA-003-001-004
type: assertion
title: Never offer a branch with open or unmerged work
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-003-001]
governed_by: [FND-002]
---

# BA-003-001-004 Never offer a branch with open or unmerged work

Given a branch with an open pull request, or with commits that are in no merged pull request, when the branch report runs, then that branch is not offered for deletion and the report says why.
