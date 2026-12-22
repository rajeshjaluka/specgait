---
id: BA-174
type: assertion
title: Choose when a draft becomes a version
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-034]
governed_by: [FND-001]
---

# BA-174 Choose when a draft becomes a version

Given the team's draft-versions setting in the workflow definition, when it is "on save or submit" (the default), then a draft is one autosaved working copy and a version is made only when the person saves or submits; when it is "every kept AI turn", then each AI edit the person keeps also makes a version. A change to the setting is reviewed at the workflow definition's gate, applies only to drafts started after it, and is recorded in its history (OQ-031).
