---
id: BA-026
type: assertion
title: Mark direct dependents stale
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-001-005-001]
derives_from: [ST-005]
governed_by: [FND-002]
---

# BA-026 Mark direct dependents stale

Given an approved version of artifact B that links to artifact A with a derives-from, verifies, implements or governed-by link (OQ-005), when a new version of A becomes approved, then B is marked stale and the staleness record names A and the change that caused it.
