---
id: ST-003-001
type: story
title: Clean up branches after merge
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
governed_by: [FND-002]
---

# ST-003-001 Clean up branches after merge

As a team member using SpecGait, I want each increment's branch removed once its pull request is merged, and leftover merged branches flagged, so that the branch list shows only work in progress and nobody builds on a stale branch.

**Constraint it targets:** The branch list shows only open work.

**Graph entities it touches:** Branch, Pull request, Host settings, Protection rule.

**Why.** In SpecGait's own repository, 14 merged branches were left behind before automatic deletion was turned on, and a protection rule covering every branch then blocked deletion (GitHub error GH006).

Assertions are in `assertions/` with IDs starting `BA-003-001-`.
