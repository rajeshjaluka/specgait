---
id: BA-138
type: assertion
title: Another group confirms its own dependents
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-029]
governed_by: [FND-001]
---

# BA-138 Another group confirms its own dependents

Given a dependent whose gate group differs from the upstream's, when the owner marks it still holds, then that group gets a confirm request with the upstream change beside it, and the sprint cannot pass its phase gate until the request is confirmed or turned into rework.
