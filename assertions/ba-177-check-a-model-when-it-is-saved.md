---
id: BA-177
type: assertion
title: Check a model when it is saved
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-039]
governed_by: [FND-001]
---

# BA-177 Check a model when it is saved

Given an admin saving a model in the team settings, when SpecGait sends one short test prompt with a tool, then a model that answers with the tool call is saved, a model that cannot chat (such as an embedding-only model) is refused, and a model that answers without the tool call is saved with a warning that the plain-text fallback will be used (ADR-010).
