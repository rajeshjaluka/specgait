---
id: BA-084
type: assertion
title: Refuse a type from a later phase
version: 1
status: proposed
owner: rajeshjaluka
former_ids: [BA-002-010-002]
derives_from: [ST-017]
governed_by: [FND-002]
---

# BA-084 Refuse a type from a later phase

Given a sprint in a phase, when someone creates an artifact for it whose type belongs only to a later phase, then the request is refused, nothing is saved, and the message names the phase where that type belongs.
