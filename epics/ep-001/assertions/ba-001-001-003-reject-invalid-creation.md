---
id: BA-001-001-003
type: assertion
title: Reject invalid creation
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-001-001]
governed_by: [FND-002]
---

# BA-001-001-003 Reject invalid creation

Given a request with a missing type, title or owner, or a type the workflow definition does not declare, when an actor creates an artifact, then the request is rejected and the reason names each invalid field.
