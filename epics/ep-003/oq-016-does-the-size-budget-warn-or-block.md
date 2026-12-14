---
id: OQ-016
type: open-question
title: Does the size budget warn or block
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
affects: [BA-003-005-002, BA-003-005-004]
---

# OQ-016 Does the size budget warn or block

**Question.** Does a pull request over the review-size budget only warn, or can it block the merge?

**Options.**

1. **Warn only (proposed).** CI reports the overage and a split suggestion, but the merge is allowed. Simple, and the reviewer decides.
2. **Block unless a reason is approved.** CI fails over budget until the increment's gate group approves a recorded reason. Strongest, but adds a step for large but readable changes.
3. **Team chooses.** A setting picks warn or block per team. Most flexible, one more setting to explain.

**Decision.** Warn only.

**Effect on the spec (added by the Coding Agent).** BA-003-005-002 warns and never blocks. BA-003-005-004 shows a recorded reason instead of needing an approved one, and BA-003-006-003 names it.
