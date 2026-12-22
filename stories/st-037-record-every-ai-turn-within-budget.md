---
id: ST-037
type: story
title: Record every AI turn within budget
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-002]
---

# ST-037 Record every AI turn within budget

As an auditor or team lead, I want every AI turn recorded with its model, tokens and cost, and the budgets enforced, so that we know who and what wrote each part and never overspend silently.

**Constraint it targets:** Attribution and cost stay visible.

**Graph entities it touches:** AI turn, Run, Draft.

**Why.** FND-004 sets 200,000 tokens per step and 5 million per epic.

Its assertions are BA-164 to BA-167, in `assertions/`.
