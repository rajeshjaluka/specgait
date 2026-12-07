---
id: OQ-008
type: open-question
title: How outcomes reach git
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
affects: [BA-002-003-001, BA-002-003-002, BA-002-003-003]
---

# OQ-008 How outcomes reach git

**Question.** How does an outcome recorded in the interface get into the repository?

**Proposed answer.** The server writes the approval or feedback file, and any status change, as a commit on the branch under review, so the outcome lands in the same pull request. Merging stays in GitHub.

**Decision.** Pending.
