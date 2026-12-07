---
id: EV-004
type: eval
kind: test
title: No stale from a draft
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-005-003]
---

# EV-004 No stale from a draft

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Save a draft change to fx-assertion.

**Expected result.** Nothing becomes stale.

**Threshold.** Pass only if every expected result holds.
