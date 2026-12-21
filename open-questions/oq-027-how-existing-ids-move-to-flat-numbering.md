---
id: OQ-027
type: open-question
title: How existing IDs move to flat numbering
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
affects: [BA-125]
---

# OQ-027 How existing IDs move to flat numbering

**Question.** What happens to the stories and assertions that already have nested IDs?

| Option | Pros | Cons |
| --- | --- | --- |
| A. Renumber once, and keep each old ID as an alias (`former_ids`) | One scheme everywhere; old references in pull requests, commits and docs still resolve | A large one-time change across links, file names and test titles |
| B. Leave existing IDs, number only new artifacts flat | No migration | Two formats for good; old nested IDs keep claiming a parent they may no longer have |

**Proposed answer.** A.

**Decision.** A, chosen by the owner on Dec 21, 2026: "Renumber existing IDs, update the folder structure, and move files if necessary." Approval and run records are not changed (FND-001), so they keep the IDs they were signed with; `docs/id-map.md` maps them.
