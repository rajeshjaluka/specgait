---
id: EV-034
type: eval
kind: test
title: Open work is never offered for deletion
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-003-001-003, BA-003-001-004]
---

# EV-034 Open work is never offered for deletion

**Action.** A repository has three remote branches: A's pull request is merged, B has an open pull request, C has two commits that are in no pull request. A person asks for the branch report.

**Expected result.** Only A is offered, with its pull request link. B and C are listed as kept, each with its reason. Nothing is deleted until the person confirms A.

**Threshold.** Pass only if every expected result holds.
