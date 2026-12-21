---
id: BA-004
type: assertion
title: Read back unchanged
version: 3
status: approved
owner: rajeshjaluka
former_ids: [BA-001-001-004]
derives_from: [ST-001]
governed_by: [FND-002]
---

# BA-004 Read back unchanged

Given a saved version, when its content is read later, then it is identical to what was saved and its stored content hash matches. Each version is its own immutable file, and the hash covers that whole file (DS-001).
