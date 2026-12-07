---
id: EV-023
type: eval
kind: test
title: Feedback carries forward
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-002-005-001, BA-002-005-002, BA-002-005-003]
---

# EV-023 Feedback carries forward

**Action.** A version is returned with two feedback items. The owner saves a new version, addresses one item with a response and resubmits.

**Expected result.** The new version shows one item addressed with the response and one still open; the reviewer sees both with the changes since the returned version.

**Threshold.** Pass only if every expected result holds.
