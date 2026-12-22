---
id: ST-005
type: story
title: Mark downstream artifacts stale
version: 1
status: approved
owner: rajeshjaluka
former_ids: [ST-001-005]
derives_from: [EP-001]
governed_by: [FND-002]
---

# ST-005 Mark downstream artifacts stale

As a team, I want downstream artifacts marked stale when something upstream is approved anew, so that we never build on outdated work.

**Constraint it targets:** change impact.

**Graph entities it touches:** Version, Link, Staleness record.

Its assertions are BA-026 to BA-032, in `assertions/`.
