---
id: NFR-016
type: nfr
title: Model-agnostic
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
---

# NFR-016 Model-agnostic

**Requirement.** Any model the team chooses, local or SaaS, works through one connector contract; adding a provider needs no change to the core.

**Measure.** The same authoring tests pass against the scripted fake model and the local default model (ADR-009 v2), with only the team settings changed; at least one SaaS model is added with IDEA-022.
