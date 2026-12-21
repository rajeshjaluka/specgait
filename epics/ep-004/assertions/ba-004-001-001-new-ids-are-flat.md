---
id: BA-004-001-001
type: assertion
title: New IDs are flat
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-004-001]
governed_by: [FND-001]
---

# BA-004-001-001 New IDs are flat

Given any artifact type, when an artifact is created, then its ID is the type's prefix and the next unused number for that type, zero-padded to three digits (for example `ST-042`, `BA-317`), whatever its parent.
