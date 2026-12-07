---
id: EV-015
type: eval
kind: test
title: Owner approval in a larger group
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-004-009]
---

# EV-015 Owner approval in a larger group


**Action.** Group of 2 that includes the owner, quorum 1: the owner approves, then the other member approves. Repeat with a group of 1 that is only the owner.

**Expected result.** In the group of 2, still proposed after the owner, approved after the other member. In the group of 1, approved after the owner.

**Threshold.** Pass only if every expected result holds.
