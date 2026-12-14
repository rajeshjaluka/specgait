---
id: EV-046
type: eval
kind: test
title: An issue follows the gate of what it affects
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-003-007-001, BA-003-007-002, BA-003-007-004]
---

# EV-046 An issue follows the gate of what it affects

**Action.** A tester records an issue against assertion BA-X (gated by the business-user group) and submits it. A developer who is not in the business-user group tries to approve it; then a business-user member approves it. BA-X is changed for it and approved, and a person traces BA-X up.

**Expected result.** The developer is refused with not_a_member; the business user's approval completes it. The trace of BA-X shows the issue with its `affects` link.

**Threshold.** Pass only if every expected result holds.
