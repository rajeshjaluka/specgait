---
id: IDEA-021
type: idea
title: Models allowed per sprint
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-001]
---

# IDEA-021 Models allowed per sprint

**Backlog.** Logged at the owner's request on Dec 22, 2026 ("3 when you implement the team's ability to define a workflow").

## Approach (Step 2.1)

At kickoff the Scrum Master can narrow the team's allowed models for one sprint, for example "local models only" for a sprint that touches sensitive code. The list defaults to the team's allowed models, and the chat offers only the sprint's models.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Low | None of its own |
| Compute | Low | A filter on the model list |
| Dependencies | Low | None |
| Security | Low | Narrows what context can be sent where |
| Spec fit | Partly in the spec | BA-146 v2 covers the team's allowed models; the per-sprint list needs its own assertion |
| Effort | Low | One setting at kickoff, read by the chat |
| Confidence | Medium | Not measured |

**Pros.** Real control for sensitive or budget-limited sprints.

**Cons.** One more setting at kickoff.

**Verdict.** Backlog. Build it with ST-030, when teams define their own workflow.
