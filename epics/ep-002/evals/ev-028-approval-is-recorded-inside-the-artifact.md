---
id: EV-028
type: eval
kind: test
title: Approval is recorded inside the artifact
version: 2
status: approved
owner: rajeshjaluka
verifies: [BA-002-003-001, BA-002-003-007, BA-002-008-003, NFR-009]
---

# EV-028 Approval is recorded inside the artifact

**Action.** A signed-in member approves a version through the interface.

**Expected result.** The approval is the last entry in the artifact's history file, naming the member and chained to the previous entry; no version file changes; the event history names the member as actor; no separate approval file is written.

**Threshold.** Pass only if every expected result holds.
