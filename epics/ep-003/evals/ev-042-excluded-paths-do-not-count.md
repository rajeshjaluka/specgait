---
id: EV-042
type: eval
kind: test
title: Excluded paths do not count
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-003-005-001]
---

# EV-042 Excluded paths do not count

**Action.** A pull request changes 120 lines in `src/` and 3,000 lines in `pnpm-lock.yaml`; the budget is 400.

**Expected result.** Count is 120, within budget; the report lists `pnpm-lock.yaml` as excluded.

**Threshold.** Pass only if every expected result holds.
