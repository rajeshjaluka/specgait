---
id: BA-136
type: assertion
title: Rework sends the dependent back
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-029]
governed_by: [FND-001]
---

# BA-136 Rework sends the dependent back

Given a dependent marked rework, when the upstream version is approved, then the dependent moves to rework under its owner, and its sprint cannot pass its phase gate until a new version of the dependent is approved.
