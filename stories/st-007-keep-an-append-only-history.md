---
id: ST-007
type: story
title: Keep an append-only history
version: 1
status: approved
owner: rajeshjaluka
former_ids: [ST-001-007]
derives_from: [EP-001]
governed_by: [FND-002]
---

# ST-007 Keep an append-only history

As an auditor or future maintainer, I want an append-only history of every change, so that we can see who did what and when.

**Constraint it targets:** integrity of the record.

**Graph entities it touches:** Event, Actor.

Its assertions are BA-037 to BA-040, in `assertions/`.
