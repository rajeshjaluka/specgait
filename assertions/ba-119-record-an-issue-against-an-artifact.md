---
id: BA-119
type: assertion
title: Record an issue against an artifact
version: 2
status: proposed
owner: rajeshjaluka
former_ids: [BA-003-007-001]
derives_from: [ST-025]
governed_by: [FND-002]
---

# BA-119 Record an issue against an artifact

Given an existing artifact such as an assertion, an eval, a design or an ADR, when a person or an agent records an issue, then a new artifact of type issue is created as a draft with a description and an `affects` link to that artifact. If the affected artifacts have different gates, one issue is created per gate, each with the same description, affecting only that gate's artifacts and joined to the first by a `shares_cause` link (OQ-025, version 2).
