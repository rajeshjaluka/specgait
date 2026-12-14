---
id: EV-045
type: eval
kind: test
title: A story is delivered when its stack is merged
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-003-004-005, BA-003-004-006, BA-003-005-005]
---

# EV-045 A story is delivered when its stack is merged

**Action.** INC-A implements ST-A and is open. A developer splits it. Part 1 (300 lines) adds a data model and proves no assertion; part 2 (250 lines) proves both of ST-A's assertions. The budget is 400. Part 1 merges, then part 2.

**Expected result.** Both parts pass the size check on their own. After part 1 merges, coverage shows ST-A as not implemented; after part 2 merges, it shows ST-A implemented by both parts. ST-A's assertions are unchanged throughout.

**Threshold.** Pass only if every expected result holds.
