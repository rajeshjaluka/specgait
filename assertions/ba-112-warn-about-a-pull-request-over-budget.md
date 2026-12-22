---
id: BA-112
type: assertion
title: Warn about a pull request over budget
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-003-005-002]
derives_from: [ST-023]
governed_by: [FND-002]
---

# BA-112 Warn about a pull request over budget

Given a pull request whose count is over the review-size budget, when the size check runs in CI, then it reports the count, the budget and the largest files as a warning, and does not block the merge (OQ-016).
