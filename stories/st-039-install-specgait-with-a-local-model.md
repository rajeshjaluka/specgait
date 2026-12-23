---
id: ST-039
type: story
title: Install SpecGait with a local AI model
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-002]
---

# ST-039 Install SpecGait with a local AI model

As an admin installing SpecGait, including in an enterprise, I want it to come with a local AI model on the same server, so that authors can draft with the AI from day one, with no API key, vendor contract or data leaving our servers, and I can add a cloud model later if we want one.

**Constraint it targets:** AI drafting works as soon as SpecGait is installed.

**Graph entities it touches:** Installation, Model, Team settings, Credential source.

**Why.** The owner chose a local model as the default for every installation (Dec 23, 2026). How models are called is ADR-009 version 2.

Its assertions are BA-175 to BA-179, in `assertions/`.
