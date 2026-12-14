---
id: EV-034
type: eval
kind: test
title: Unmerged work is never offered for deletion
version: 2
status: proposed
owner: rajeshjaluka
verifies: [BA-003-001-003, BA-003-001-004]
---

# EV-034 Unmerged work is never offered for deletion

**Action.** A repository has four remote branches: A was squash-merged into main; B was merged with a merge commit; C was squash-merged and then got one more commit; D has one commit not on main. Ann authored A. Ben, a developer-group member, asks for the branch report.

**Expected result.** A and B are offered, each with the commit on main that holds its change. C and D are listed as kept, each marked as having work not found on main. A is deleted only after Ben confirms; Cy, who is neither A's author nor in the developer group, is refused.

**Threshold.** Pass only if every expected result holds.
