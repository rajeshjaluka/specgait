---
id: EV-019
type: eval
kind: test
title: Return needs feedback
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-002-003-002]
---

# EV-019 Return needs feedback

**Action.** A member tries to return a version with empty feedback, then with feedback.

**Expected result.** The first attempt is refused; the second records the outcome and the owner's queue shows it.

**Threshold.** Pass only if every expected result holds.
