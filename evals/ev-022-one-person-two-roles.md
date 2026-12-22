---
id: EV-022
type: eval
kind: test
title: One person, two roles
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-055, BA-057, BA-058]
---

# EV-022 One person, two roles

**Action.** Gate with per-role quorum 1 for developer and business user; RJ holds both roles. RJ approves as developer, then as business user.

**Expected result.** After the first, the gate shows business user as short; after the second, the version is approved.

**Threshold.** Pass only if every expected result holds.
