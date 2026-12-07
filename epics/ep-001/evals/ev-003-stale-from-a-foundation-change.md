---
id: EV-003
type: eval
kind: test
title: Stale from a foundation change
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-001-005-001]
---

# EV-003 Stale from a foundation change

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Approve a new version of fx-foundation.

**Expected result.** Only fx-increment becomes stale.

**Threshold.** Pass only if every expected result holds.
