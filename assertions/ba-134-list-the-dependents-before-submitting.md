---
id: BA-134
type: assertion
title: List the dependents before submitting
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-029]
governed_by: [FND-001]
---

# BA-134 List the dependents before submitting

Given an approved artifact with approved dependents along links that spread staleness, when its owner submits a new version, then every such dependent is listed with its owner and gate group, and the submit is not recorded until each dependent has a choice: still holds, rework, or withdraw.
