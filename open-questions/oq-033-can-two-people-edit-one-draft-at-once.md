---
id: OQ-033
type: open-question
title: Can two people edit one draft at once
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
affects: [BA-169]
---

# OQ-033 Can two people edit one draft at once

**Question.** May two invited people change the same draft at the same time?

| Option | Pros | Cons |
| --- | --- | --- |
| A. One editor at a time, with hand-over | Simple; no merge conflicts; clear attribution | Others wait or comment instead |
| B. Live co-editing, like a shared document | Fastest for pairs | Needs real-time merging (IDEA-019); attribution per section gets harder |
| C. A team setting: A by default, B switched on by an enterprise | A ships first; enterprises that want co-editing turn it on without a spec change | B must still be built (IDEA-019) before the switch does anything; two editing behaviours to test; changing the setting goes through the workflow definition's gate |

**Proposed answer.** A for the first release; B later if teams ask for it.

**Decision.** Option C: A for the first release, with a team setting in the workflow definition that lets an enterprise turn on B. Until live co-editing (IDEA-019) is built, the setting accepts only A and refuses B with a message that it is planned. A change to the setting is reviewed at the workflow definition's gate and recorded in its history (OQ-022), and applies only to drafts opened after the change.
