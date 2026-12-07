---
id: EV-011
type: eval
kind: test
title: Cycle rejected
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-002-003]
---

# EV-011 Cycle rejected

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Link fx-story to fx-assertion with derives from.

**Expected result.** Rejected, with the cycle shown.

**Threshold.** Pass only if every expected result holds.
