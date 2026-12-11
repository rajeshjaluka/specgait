---
id: EV-031
type: eval
kind: test
title: Role sees only permitted types
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-002-009-002, BA-002-009-003, BA-002-009-006]
---

# EV-031 Role sees only permitted types

**Action.** Business users may see epics, stories and assertions only. A business user opens an assertion, its downstream trace, and the coverage report for its epic.

**Expected result.** The assertion is shown in full; in the trace its tests and increments appear only as ID, type and restricted; the coverage report lists every test and increment with ID, title, type and status, identical to a developer's report; opening a test from the report is refused.

**Threshold.** Pass only if every expected result holds.
