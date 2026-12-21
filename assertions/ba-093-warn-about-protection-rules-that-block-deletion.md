---
id: BA-093
type: assertion
title: Warn about protection rules that block deletion
version: 1
status: parked
owner: rajeshjaluka
former_ids: [BA-003-001-002]
derives_from: [ST-019]
governed_by: [FND-002]
---

# BA-093 Warn about protection rules that block deletion

Given a branch protection rule or ruleset that covers every branch rather than only the default branch, when `specgait init` or the branch report runs, then it warns that automatic deletion will silently fail and names the rule.

**Parked.** Needs a git host's protection rules, which the MVP does not read (OQ-018). Reactivate with host support in a later epic.
