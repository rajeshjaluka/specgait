---
id: EV-032
type: eval
kind: test
title: Gate must stay reviewable
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-002-009-005]
---

# EV-032 Gate must stay reviewable

**Action.** An administrator saves a configuration in which the developer group cannot see ADRs, while ADRs wait at the Phase 4 gate approved by developers.

**Expected result.** Refused, naming the Phase 4 gate and the ADR type.

**Threshold.** Pass only if every expected result holds.
