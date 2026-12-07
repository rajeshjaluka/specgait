---
id: EV-014
type: eval
kind: test
title: Returns send a version back to draft
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-001-004-008, BA-001-003-002]
---

# EV-014 Returns send a version back to draft

**Action.** Group of 3, quorum 2 overall: one member returns the version with feedback, then a second member tries to return it with no feedback, then returns it with feedback.

**Expected result.** Proposed after the first return; the return without feedback is refused; draft after the second return, with both feedback entries stored against the version.

**Threshold.** Pass only if every expected result holds.
