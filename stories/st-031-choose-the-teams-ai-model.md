---
id: ST-031
type: story
title: Choose the team's AI model
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-002]
---

# ST-031 Choose the team's AI model

As a team lead, I want to choose the AI model the team drafts with, a local model or a SaaS model such as Claude or OpenAI with the team's key, so that we use the model our budget, data rules and preferences allow.

**Constraint it targets:** Any model, local or SaaS, with keys kept secret.

**Graph entities it touches:** Team, Model setting.

**Why.** The owner asked for a local model or keys to a SaaS model. Where the key lives is OQ-030.

Its assertions are BA-144 to BA-146, in `assertions/`.
