---
id: EV-013
type: eval
kind: test
title: Coverage gap after link removal
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-001-002-006, BA-001-006-003, BA-001-006-004]
---

# EV-013 Coverage gap after link removal

**Fixture.** A small graph in which every artifact starts approved. Links point from the dependent artifact to the one it depends on:

- fx-story derives from fx-epic
- fx-assertion derives from fx-story
- fx-test verifies fx-assertion
- fx-adr derives from fx-assertion
- fx-increment implements fx-assertion
- fx-increment is governed by fx-foundation

**Action.** Remove the verifies link from fx-test to fx-assertion, then request a coverage report and a readiness report for fx-epic.

**Expected result.** The coverage report marks fx-assertion as a gap; the readiness report says not ready and lists fx-assertion as having no verifying test or eval. The removal appears in history.

**Threshold.** Pass only if every expected result holds.
