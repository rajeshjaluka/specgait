---
id: EV-029
type: eval
kind: test
title: Locked while under review
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-002-005-003]
---

# EV-029 Locked while under review

**Action.** The owner of a proposed version tries to save new content; then a reviewer returns it with feedback; then the owner saves new content.

**Expected result.** The first save is refused; after the return the save creates a new draft version.

**Threshold.** Pass only if every expected result holds.
