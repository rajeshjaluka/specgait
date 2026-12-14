---
id: EV-043
type: eval
kind: test
title: Over budget suggests a split
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-003-005-002, BA-003-005-003]
---

# EV-043 Over budget suggests a split

**Action.** An increment implements ST-A (300 lines) and ST-B (250 lines); the budget is 400.

**Expected result.** Reported as 550 against 400, with a suggested split into one increment per story and their estimated counts.

**Threshold.** Pass only if every expected result holds.
