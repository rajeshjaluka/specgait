---
id: ST-013
type: story
title: Revisit an earlier gate
version: 2
status: proposed
owner: rajeshjaluka
former_ids: [ST-002-006]
derives_from: [EP-002]
governed_by: [FND-002]
---

# ST-013 Revisit an earlier gate

As an owner, I want to see what will become stale, and which phase the sprint returns to, before I change an approved upstream artifact or add one to an earlier phase, so that iteration is safe.

**Graph entities it touches:** Version, Impact preview, Staleness record, Sprint scope, Phase.

*Version 2 (Dec 21, 2026): a change to an earlier phase sends the whole sprint back to that phase (BA-068). The owner chose this over amending in place or parking the change.*

Its assertions are BA-066 to BA-068, in `assertions/`.
