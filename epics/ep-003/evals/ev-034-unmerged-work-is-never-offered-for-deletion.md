---
id: EV-034
type: eval
kind: test
title: Unmerged work is never offered for deletion
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-003-001-003, BA-003-001-004]
---

# EV-034 Unmerged work is never offered for deletion

**Action.** A repository has three remote branches: all of A's commits are on main; B has one commit not on main; C has two commits not on main. Ann authored A. Ben, a developer-group member, asks for the branch report.

**Expected result.** Only A is offered, with the commit where it was merged. B and C are listed as kept, with 1 and 2 unmerged commits. A is deleted only after Ben confirms; Cy, who is neither A's author nor in the developer group, is refused.

**Threshold.** Pass only if every expected result holds.
