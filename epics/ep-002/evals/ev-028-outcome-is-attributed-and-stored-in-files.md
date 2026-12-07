---
id: EV-028
type: eval
kind: test
title: Outcome is attributed and stored in files
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-002-008-003, NFR-009]
---

# EV-028 Outcome is attributed and stored in files

**Action.** A signed-in member approves a version through the interface.

**Expected result.** An approval file names the member as approver, the event history names them as actor, and no other store holds the decision.

**Threshold.** Pass only if every expected result holds.
