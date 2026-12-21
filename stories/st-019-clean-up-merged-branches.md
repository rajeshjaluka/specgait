---
id: ST-019
type: story
title: Clean up branches after merge
version: 2
status: approved
owner: rajeshjaluka
former_ids: [ST-003-001]
derives_from: [EP-003]
governed_by: [FND-002]
---

# ST-019 Clean up branches after merge

As a team member using SpecGait, I want branches whose work is already merged found and offered for deletion, and my local copies pruned, so that the branch list shows only work in progress and nobody builds on a stale branch.

**Constraint it targets:** The branch list shows only open work.

**Graph entities it touches:** Branch, Merge.

**Why.** In SpecGait's own repository, 14 merged branches were left behind before automatic deletion was turned on, and a protection rule covering every branch then blocked deletion (GitHub error GH006).

**MVP scope (OQ-018).** The MVP works from git alone, so it finds branches already merged into the default branch. Checking a host's automatic-deletion setting and protection rules (BA-092 and BA-093) is parked until host support is added.

Its assertions are BA-092 to BA-096, in `assertions/`.
