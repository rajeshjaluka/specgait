---
id: NFR-009
type: nfr
title: One store
version: 2
status: approved
owner: rajeshjaluka
derives_from: [EP-002]
---

# NFR-009 One store

**Requirement.** The interface adds no store of its own for workflow records.

**Measure.** Every outcome, feedback note and status change is written into the artifact folders EP-001 defines, in each artifact's history file (OQ-008, DS-001); deleting the server's cache loses nothing. The only other store is the user-account store for sign-in (OQ-009), which holds no workflow records.
