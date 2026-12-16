---
id: EV-035
type: eval
kind: test
title: An agent cannot delete a branch
version: 2
status: proposed
owner: rajeshjaluka
verifies: [BA-003-001-003]
---

# EV-035 An agent cannot delete a branch

**Action.** An agent (SPECGAIT_AGENT set) asks to delete merged branch A.

**Expected result.** Refused with agent_cannot_delete; A still exists.

**Threshold.** Pass only if every expected result holds.

**Version 2 (Phase 5).** The refusal code is `agent_cannot_delete`, as DS-008 defines it; version 1 named `agent_cannot_decide`, which DS-002 uses for approvals.
