---
id: EV-016
type: eval
kind: test
title: Park and reactivate
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-004-010, BA-001-003-005, BA-001-006-004]
---

# EV-016 Park and reactivate

**Action.** Group of 1, quorum 1: the member parks a proposed assertion with a reason. Request a readiness report for its epic. Then the owner reactivates the assertion.

**Expected result.** The assertion is parked and listed as parked; the readiness report lists it separately and does not count it as not approved; after reactivation it is draft and the park reason is still visible.

**Threshold.** Pass only if every expected result holds.
