---
id: EV-041
type: eval
kind: test
title: A dependency cycle is reported
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-003-004-002]
---

# EV-041 A dependency cycle is reported

**Action.** Two increments each need the other (declared build-order notes in both directions).

**Expected result.** No order is produced; the cycle is reported as INC-A -> INC-B -> INC-A.

**Threshold.** Pass only if every expected result holds.
