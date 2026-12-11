---
id: EV-017
type: eval
kind: test
title: Queue shows only my pending items
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-002-001-001, BA-002-001-002]
---

# EV-017 Queue shows only my pending items

**Action.** Alice is in the developer group only. V1 waits at a developer gate and Alice has not decided it. V2 waits at a developer gate and Alice has already approved it. V3 waits at a business-user gate. Alice opens her queue.

**Expected result.** Only V1 is listed.

**Threshold.** Pass only if every expected result holds.
