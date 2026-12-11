---
id: EV-028
type: eval
kind: test
title: Approval is recorded inside the artifact
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-002-003-001, BA-002-003-007, BA-002-008-003, NFR-009]
---

# EV-028 Approval is recorded inside the artifact

**Action.** A signed-in member approves a version through the interface.

**Expected result.** The approval appears at the end of the artifact's own review log naming the member; the version number and content hash are unchanged; the event history names the member as actor; no separate approval file is written.

**Threshold.** Pass only if every expected result holds.
