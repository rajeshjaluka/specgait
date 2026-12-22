---
id: BA-050
type: assertion
title: Approve
version: 2
status: approved
owner: rajeshjaluka
former_ids: [BA-002-003-001]
derives_from: [ST-010]
governed_by: [FND-002]
---

# BA-050 Approve

Given a proposed version waiting at a gate where the user is a member, when they approve it, then the approval is appended to the history file in the artifact's folder, with the user, role, timestamp, version and quorum policy, and the version leaves their queue (OQ-008, DS-001).
