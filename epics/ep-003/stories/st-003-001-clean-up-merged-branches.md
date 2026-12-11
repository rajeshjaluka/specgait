---
id: ST-003-001
type: story
title: Clean up branches after merge
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-003]
---

# ST-003-001 Clean up branches after merge

**Status.** Draft from the owner's request on Dec 11, 2026. Assertions and evals come in Phase 1 for EP-003.

**Story.** As a team member using SpecGait, I want each increment's branch removed once its pull request is merged, and old merged branches flagged, so that the branch list shows only work in progress and nobody builds on a stale branch.

**Why.** In SpecGait's own repository, 14 merged branches were left behind before automatic deletion was turned on; the owner could not tell which work was still active.

**Candidate acceptance points (for Phase 1):**

- When SpecGait sets up a repository (`specgait init`), it checks that the git host deletes head branches on merge, and offers to turn it on.
- The same check warns when a branch protection rule covers every branch instead of only `main`: such a rule blocks deletion, so automatic deletion silently does nothing (seen in SpecGait's own repository, GitHub error GH006).
- A readiness or health report lists remote branches whose pull request is merged or closed, with the PR link, and offers to delete them; deleting needs a person's confirmation, never an agent's alone.
- A branch with an open pull request, or with commits not in any merged pull request, is never offered for deletion.
- Local copies are pruned (`git fetch --prune`) as part of switching back to main after a merge.
