---
id: BA-012
type: assertion
title: Reject a disallowed transition
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-001-003-002]
derives_from: [ST-003]
governed_by: [FND-002]
---

# BA-012 Reject a disallowed transition

Given any version, when a status change outside the allowed transitions is requested, then it is rejected and the status stays unchanged. The allowed transitions are draft to proposed, proposed to approved, proposed to draft (returned with feedback, OQ-001), proposed to parked and draft to parked (OQ-001), parked to draft (OQ-001), approved to stale, approved to superseded, stale to approved, and stale to superseded.
