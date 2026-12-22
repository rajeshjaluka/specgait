---
id: ST-030
type: story
title: Define the team's workflow steps and who they invite
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-002]
---

# ST-030 Define the team's workflow steps and who they invite

As a team lead, I want to define the steps of each phase, the personas each step invites and the artifact types each step produces, so that SpecGait can guide every sprint through our own way of working.

**Constraint it targets:** Each step knows its personas and artifact types.

**Graph entities it touches:** Workflow definition, Phase, Step, Persona, Artifact type.

**Why.** The workflow definition (WF-001, ADR-005) already declares phases, gates and types; ST-017 limits each phase's types. Steps and personas are new.

Its assertions are BA-141 to BA-143, in `assertions/`.
