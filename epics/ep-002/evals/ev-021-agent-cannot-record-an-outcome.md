---
id: EV-021
type: eval
kind: test
title: Agent cannot record an outcome
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-002-003-005]
---

# EV-021 Agent cannot record an outcome

**Action.** An agent calls the API to approve a proposed version.

**Expected result.** Refused; no approval file or event is written.

**Threshold.** Pass only if every expected result holds.
