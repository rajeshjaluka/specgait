---
id: BA-095
type: assertion
title: Never offer a branch with unmerged work
version: 2
status: approved
owner: rajeshjaluka
former_ids: [BA-003-001-004]
derives_from: [ST-019]
governed_by: [FND-002]
---

# BA-095 Never offer a branch with unmerged work

Given a branch with any change that is not found on the default branch, when the branch report runs, then that branch is not offered for deletion and the report says it has work not found on the default branch.

*Version 2 (Phase 2, SPK-002): judged by changes rather than commits, and no commit count, which is misleading after a squash merge.*
