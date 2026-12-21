---
id: BA-123
type: assertion
title: New IDs are flat
version: 1
status: proposed
owner: rajeshjaluka
former_ids: [BA-004-001-001]
derives_from: [ST-026]
governed_by: [FND-001]
---

# BA-123 New IDs are flat

Given any artifact type, when an artifact is created, then its ID is the type's prefix and the next unused number for that type, zero-padded to three digits (for example `ST-042`, `BA-317`), whatever its parent.
