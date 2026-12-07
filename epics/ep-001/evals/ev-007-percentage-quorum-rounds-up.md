---
id: EV-007
type: eval
kind: test
title: Percentage quorum rounds up
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-001-004-003]
---

# EV-007 Percentage quorum rounds up


**Action.** Group of 3, quorum 50 percent overall: record 1 approval, then a 2nd.

**Expected result.** Proposed after 1, approved after 2, because 1.5 rounds up to 2.

**Threshold.** Pass only if every expected result holds.
