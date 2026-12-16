---
id: IDEA-014
type: idea
title: AI-written review brief beside each review item
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
addresses: [ST-002-002]
---

# IDEA-014 AI-written review brief beside each review item

## Approach (Step 2.1)

A hybrid add-on to IDEA-011 or IDEA-012. When a version enters a queue, an agent writes a short brief for the reviewer: what changed since the baseline in plain words, which assertions and tests it touches, and whether each open feedback note looks addressed. The brief is marked as agent-written, kept with the item, and never records an outcome (BA-002-003-005).

**Assumptions.** A model call per review item is acceptable within the FND-004 budgets.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Medium | About 5,000 to 15,000 tokens per item (estimate: the version, its baseline and its neighbours). About 150 items a sprint is 0.75 to 2.25 million tokens, against 5 million per epic in FND-004 |
| Compute | Low | One model call per item |
| Dependencies | Medium | A model API key on the server (a secret under FND-004) |
| Security | Medium | Artifact content leaves the server for the model provider; Confidential content needs the owner's case-by-case approval (FND-004) |
| Accuracy risk | Medium | A brief that misses a change could steer a reviewer; the real diff stays on the same screen |
| Spec fit | Not in the spec | No assertion asks for a brief; adding it needs a new story at the business-user gate |
| Effort | Low to medium | One prompt, one panel, a cache per version |
| Confidence | Medium | Not measured |

**Pros.** Business users get a plain-language summary instead of reading a diff. Could speed up reviews of long artifacts.

**Cons.** Not in the approved spec, so it would grow EP-002 (risk R-6). Adds a model cost and a secret to the server. Its accuracy is unmeasured and would need its own evals.

**Verdict.** Recommend parking. Reconsider after one sprint of reviews in the interface shows where reviewers spend their time.
