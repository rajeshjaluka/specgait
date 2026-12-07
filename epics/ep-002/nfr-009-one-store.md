---
id: NFR-009
type: nfr
title: One store
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
---

# NFR-009 One store

**Requirement.** The interface adds no store of its own.

**Measure.** Every outcome, feedback item and status change is written to the same files EP-001 defines; deleting the server's cache loses nothing.
