---
id: EV-024
type: eval
kind: test
title: Impact shown before approving
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-002-002-005]
---

# EV-024 Impact shown before approving

**Action.** A reviewer opens a proposed version of an assertion that has two approved evals and one increment depending on it.

**Expected result.** The interface lists the two evals and the increment as would-become-stale before any outcome is recorded.

**Threshold.** Pass only if every expected result holds.
