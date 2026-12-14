---
id: EV-036
type: eval
kind: test
title: A protection rule on every branch is named
version: 1
status: parked
owner: rajeshjaluka
verifies: [BA-003-001-002]
---

# EV-036 A protection rule on every branch is named

**Action.** The host has a rule covering all branches (pattern `*`) and automatic deletion on. A person runs `specgait init`.

**Expected result.** A warning names the rule and says automatic deletion will fail.

**Threshold.** Pass only if every expected result holds.

**Parked.** Verifies BA-003-001-002, parked with it (OQ-018).
