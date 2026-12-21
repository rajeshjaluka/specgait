---
id: ST-023
type: story
title: Keep each pull request within its review-size budget
version: 1
status: approved
owner: rajeshjaluka
former_ids: [ST-003-005]
derives_from: [EP-003]
governed_by: [FND-002]
---

# ST-023 Keep each pull request within its review-size budget

As a reviewer, I want each pull request checked against the team's review-size budget, with a split suggested when it is over, so that no review is too large to read properly.

**Constraint it targets:** No review is too large to read properly.

**Graph entities it touches:** Pull request, Change size, Review-size budget.

Its assertions are BA-111 to BA-115, in `assertions/`.
