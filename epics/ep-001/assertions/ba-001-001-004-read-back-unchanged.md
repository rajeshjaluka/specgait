---
id: BA-001-001-004
type: assertion
title: Read back unchanged
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [ST-001-001]
governed_by: [FND-002]
---

# BA-001-001-004 Read back unchanged

Given a saved version, when its content is read later, then it is identical to what was saved and its stored content hash matches. The hash covers the artifact's content, not the review log appended at the end of its file (EP-002 OQ-008).
