---
id: BA-002-003-007
type: assertion
title: Keep the review log append-only
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-002-003]
governed_by: [FND-002]
---

# BA-002-003-007 Keep the review log append-only

Given an artifact file, when anything changes its review log, then only new entries may be added at the end; editing or deleting an entry is refused. Adding an entry does not create a new version and does not change the version's content hash, which covers the content above the review log (OQ-008, BA-001-001-004).
