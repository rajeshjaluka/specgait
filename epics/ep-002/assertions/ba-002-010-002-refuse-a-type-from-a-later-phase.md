---
id: BA-002-010-002
type: assertion
title: Refuse a type from a later phase
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-002-010]
governed_by: [FND-002]
---

# BA-002-010-002 Refuse a type from a later phase

Given a sprint in a phase, when someone creates an artifact for it whose type belongs only to a later phase, then the request is refused, nothing is saved, and the message names the phase where that type belongs.
