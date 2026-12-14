---
id: ST-003-001
type: story
title: Clean up branches after merge
version: 2
status: approved
owner: rajeshjaluka
derives_from: [EP-003]
governed_by: [FND-002]
---

# ST-003-001 Clean up branches after merge

As a team member using SpecGait, I want branches whose work is already merged found and offered for deletion, and my local copies pruned, so that the branch list shows only work in progress and nobody builds on a stale branch.

**Constraint it targets:** The branch list shows only open work.

**Graph entities it touches:** Branch, Merge.

**Why.** In SpecGait's own repository, 14 merged branches were left behind before automatic deletion was turned on, and a protection rule covering every branch then blocked deletion (GitHub error GH006).

**MVP scope (OQ-018).** The MVP works from git alone, so it finds branches already merged into the default branch. Checking a host's automatic-deletion setting and protection rules (BA-003-001-001 and BA-003-001-002) is parked until host support is added.

Assertions are in `assertions/` with IDs starting `BA-003-001-`.
