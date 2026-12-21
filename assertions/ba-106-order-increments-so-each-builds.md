---
id: BA-106
type: assertion
title: Order increments so each builds
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-003-004-002]
derives_from: [ST-022]
governed_by: [FND-002]
---

# BA-106 Order increments so each builds

Given proposed increments where one implements items that depend on another's (through derives_from, verifies or implements links, or a declared build-order note), when the plan is made, then dependent increments come after the ones they need, and a cycle is reported instead of an order.
