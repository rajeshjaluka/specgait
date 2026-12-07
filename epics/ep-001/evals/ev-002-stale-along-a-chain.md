---
id: EV-002
type: eval
kind: test
title: Stale along a chain
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-001-005-002]
---

# EV-002 Stale along a chain

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Approve a new version of fx-story.

**Expected result.** fx-assertion, fx-test, fx-adr and fx-increment become stale, with the path shown; fx-epic and fx-foundation do not.

**Threshold.** Pass only if every expected result holds.
