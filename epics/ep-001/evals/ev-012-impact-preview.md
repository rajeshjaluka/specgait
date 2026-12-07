---
id: EV-012
type: eval
kind: test
title: Impact preview
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-005-006]
---

# EV-012 Impact preview

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Ask for an impact preview of a change to fx-story.

**Expected result.** fx-assertion, fx-test, fx-adr and fx-increment are listed; nothing changes.

**Threshold.** Pass only if every expected result holds.
