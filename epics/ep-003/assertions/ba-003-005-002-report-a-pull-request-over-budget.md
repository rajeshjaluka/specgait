---
id: BA-003-005-002
type: assertion
title: Report a pull request over budget
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-003-005]
governed_by: [FND-002]
---

# BA-003-005-002 Report a pull request over budget

Given a pull request whose count is over the review-size budget, when the size check runs in CI, then it reports the count, the budget and the largest files; whether it blocks the merge follows OQ-016.
