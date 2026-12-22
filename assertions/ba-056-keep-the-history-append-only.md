---
id: BA-056
type: assertion
title: Keep the history append-only
version: 2
status: approved
owner: rajeshjaluka
former_ids: [BA-002-003-007]
derives_from: [ST-010]
governed_by: [FND-002]
---

# BA-056 Keep the history append-only

Given an artifact's history file, when anything changes it, then only new entries may be added at the end, each carrying the hash of the entry before it. Editing or deleting an entry is refused, and any change made outside the system breaks the chain and is reported by the integrity check. Adding an entry never changes a version file (OQ-008, DS-001).
