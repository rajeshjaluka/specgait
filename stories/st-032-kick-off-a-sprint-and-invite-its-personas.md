---
id: ST-032
type: story
title: Kick off a sprint and invite its personas
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-002]
---

# ST-032 Kick off a sprint and invite its personas

As a Scrum Master, I want to kick off a sprint with its scope, so that SpecGait invites the personas of the first workflow step and then each next step's personas as the work reaches them.

**Constraint it targets:** Work starts with the right people at the right step.

**Graph entities it touches:** Sprint, Invitation, Step, Persona.

**Why.** People are invited step by step, with a heads-up at kickoff (OQ-032). The AI model is not chosen at kickoff: the team settings hold the default and the allowed models, and people switch in the chat (owner, Dec 22, 2026). Limiting models per sprint is IDEA-021.

Its assertions are BA-147 to BA-149, in `assertions/`.
