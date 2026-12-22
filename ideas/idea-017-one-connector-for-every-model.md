---
id: IDEA-017
type: idea
title: One connector contract for every model
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005]
addresses: [ST-031, NFR-016]
---

# IDEA-017 One connector contract for every model

**Draft for Phase 2.** Written early at the owner's request (Dec 22, 2026); it is reviewed at the Phase 2 gate after EP-005's Phase 1 gate.

## Approach (Step 2.1)

SpecGait talks to every model through one small connector contract: send a prompt with context, stream back text and token counts. Two connectors cover most cases: the OpenAI-compatible chat API, which most local runners (for example Ollama and LM Studio) and several SaaS providers offer, and a native Anthropic connector for Claude. Teams add others by implementing the contract.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Low | No cost of its own; turns are charged by the provider |
| Compute | Low | HTTP calls; local models run on the team's own hardware |
| Dependencies | Medium | An HTTP client at most; any provider SDK needs an ADR |
| Security | Medium | Keys held outside the repository (OQ-030); context sent to a SaaS provider (BA-160) |
| Spec fit | In the spec | ST-031, NFR-016 |
| Effort | Medium | Two connectors, a connection test, settings |
| Confidence | Medium | The OpenAI-compatible API is widely implemented; provider differences in streaming and token counts need tests |

**Pros.** Covers local runners, most SaaS models, and Claude with its full features (streaming detail, prompt caching, exact token counts), with little code.

**Cons.** Minor upkeep: two connectors to test against their providers and keep current as the APIs change; differences in streaming, token counts and errors need their own tests. A single OpenAI-compatible connector was considered and set aside, because Anthropic positions its compatibility endpoint for trying Claude, not for production.

**Verdict.** Adopt, with two connectors: chosen by the owner on Dec 22, 2026 ("I am good with two connectors"). Each connector takes its credential from the source set in OQ-030.
