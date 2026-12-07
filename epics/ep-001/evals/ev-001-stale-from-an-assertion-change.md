---
id: EV-001
type: eval
kind: test
title: Stale from an assertion change
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-005-001]
---

# EV-001 Stale from an assertion change

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Approve a new version of fx-assertion.

**Expected result.** fx-test, fx-adr and fx-increment become stale; fx-story, fx-epic and fx-foundation do not.

**Threshold.** Pass only if every expected result holds.
