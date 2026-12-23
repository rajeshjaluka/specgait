---
id: IDEA-022
type: idea
title: Live tests against cloud models
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005]
governed_by: [FND-001]
---

# IDEA-022 Live tests against cloud models

**Backlog.** Logged at the owner's request on Dec 23, 2026 ("We can test the cloud-based LLM in future").

## Approach (Step 2.1)

Add live checks of the Anthropic connector and of the OpenAI-compatible connector against a hosted provider, plus recorded responses from them for CI. They run only when a key is present, are skipped otherwise, and never block a merge.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Low | A few short prompts per run |
| Compute | Low | HTTP calls |
| Dependencies | Low | The SDKs approved in ADR-009 |
| Security | Medium | A test key must be kept out of logs and recordings (FND-004) |
| Spec fit | In the spec | ADR-009, BA-178 |
| Effort | Low | One live check and one recording per connector |
| Confidence | High | Same pattern as the Ollama check |

**Pros.** Proves the Anthropic connector and hosted providers against real responses.

**Cons.** Needs a key and a small, ongoing token cost.

**Verdict.** Backlog. Pick it up when the first team adds a cloud model.
