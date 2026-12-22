---
id: BA-064
type: assertion
title: Lock a version while it is under review
version: 2
status: approved
owner: rajeshjaluka
former_ids: [BA-002-005-003]
derives_from: [ST-012]
governed_by: [FND-002]
---

# BA-064 Lock a version while it is under review

Given a proposed version, when its owner tries to save new content or submit it again, then the request is refused until its review round closes, with the version approved or returned with feedback (OQ-011, BA-023).

*Version 2 (EP-002 Phase 2): a return by one role no longer unlocks the version; the round must close first.*
