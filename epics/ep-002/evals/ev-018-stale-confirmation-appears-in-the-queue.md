---
id: EV-018
type: eval
kind: test
title: Stale confirmation appears in the queue
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-002-001-003]
---

# EV-018 Stale confirmation appears in the queue

**Action.** A new version of an upstream artifact is approved, making artifact B stale. Alice is in B's approval group and opens her queue.

**Expected result.** B is listed as needing a confirmation, with the upstream change named.

**Threshold.** Pass only if every expected result holds.
