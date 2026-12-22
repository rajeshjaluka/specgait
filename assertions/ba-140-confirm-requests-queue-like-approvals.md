---
id: BA-140
type: assertion
title: Confirm requests queue like approvals
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-029]
governed_by: [FND-001]
---

# BA-140 Confirm requests queue like approvals

Given a confirm request for a dependent (BA-138), when a member of the group that approved the dependent opens their review queue, then the request is listed beside approval tasks as "confirm still holds", with the upstream change beside the dependent; each member can confirm it or send it to rework, and it is settled by the same quorum as the dependent's own approval.
