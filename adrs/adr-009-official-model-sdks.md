---
id: ADR-009
type: adr
title: The providers' official SDKs for calling AI models
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [IDEA-017, OQ-030, ST-031, ST-039]
governed_by: [FND-001, FND-004]
drivers: [BA-145, BA-146, BA-175, BA-176, BA-177, BA-178, BA-160, BA-164, BA-165, NFR-016, NFR-017]
decision: by default use a local model served by Ollama on the SpecGait server (configurable; qwen3:8b to start, no key, localhost only, thinking off), with cloud models optional through an API key; call models through two connectors behind one contract, built on the official Anthropic and OpenAI SDKs pinned exactly, with the credential read from a configured source when a turn runs and never stored
alternatives: [two connectors on Node's built-in fetch, a multi-provider library such as the Vercel AI SDK]
reversibility: medium
dependencies: ["@anthropic-ai/sdk", openai]
---

# ADR-009 The providers' official SDKs for calling AI models

## Context

EP-005 lets a team choose its AI model: a local model or a SaaS model (ST-031). Phase 2 adopted IDEA-017, two connectors behind one contract: an OpenAI-compatible one, which also reaches local runners such as Ollama and LM Studio and company gateways, and a native one for Claude. OQ-030 decided where the credential comes from: an environment variable now, shaped as a credential source so a vault, cloud identity or gateway sign-in can be added later. FND-001 forbids a new dependency without an approved ADR.

The owner asked whether writing our own HTTP code (option A) could introduce vulnerabilities that an official SDK, fixed by its provider, would not (Dec 22, 2026).

## Decision

Use the providers' **official SDKs**, chosen by the owner on Dec 22, 2026 ("yes" to option B):

- **Anthropic connector:** `@anthropic-ai/sdk`, pinned to an exact version. Current release 1.25.0, Apache-2.0, three runtime dependencies (`standardwebhooks`, `json-schema-to-ts`, `@opentelemetry/api`) and optional peer `zod`.
- **OpenAI-compatible connector:** `openai`, pinned to an exact version. Current release 7.81.0, Apache-2.0, no runtime dependencies; its peers (`ws`, `undici`, cloud sign-in packages) are optional and not installed. Its `baseURL` setting reaches Ollama, LM Studio, other compatible providers and company gateways.
- Both sit behind one connector contract in SpecGait: send a prompt with context and tools, stream back text, tool calls and token counts. Nothing outside the connectors imports an SDK.
- **Team settings** in the workflow definition name, per allowed model: the provider (`anthropic` or `openai-compatible`), an optional base URL, the model name, and the credential source: `env` with the variable's name, or `none` for a local model. A default model is marked (BA-146 v2).
- **Credentials** are read from the source when a turn runs, held only in memory for that call, and never written to an artifact, run record, log or prompt (FND-004, NFR-017). Later sources (vault, cloud identity, gateway sign-in) are added behind the same credential-source interface when a team asks.
- **Supply chain:** exact versions in `package.json`, the lockfile committed, and a dependency audit (`pnpm audit --prod`) added to CI when the SDKs are added. Upgrades are ordinary pull requests that pass the tests.

The versions are confirmed, and the packages added, when ST-031 is built; this ADR approves the two packages.

### Default model (version 2, owner, Dec 23, 2026)

- **A local model by default, for every installation, enterprises included.** The install instructions (ST-039) set up Ollama on the same server as SpecGait and pull a model. The installer writes it as the team's default model: provider `openai-compatible`, base URL `http://localhost:11434/v1`, credential source `none`.
- **The local model is configurable, not built in.** It is an ordinary entry in the team settings, so an admin can choose any chat model pulled into Ollama (another Qwen size, Llama, Gemma, Mistral and so on) without a SpecGait release. The installer suggests **qwen3:8b**, and **qwen3:4b** for servers below the recommended memory.
- **A check when a model is saved** (BA-177): SpecGait sends one short prompt with a tool, confirms the model answers and makes the tool call, refuses models that cannot chat (such as embedding-only models), and warns when tool calls fail, since ADR-010's plain-text fallback will then be used.
- **Thinking output off.** For models with a thinking mode, such as Qwen 3, the connector turns it off: faster, cleaner replies, at some cost in reasoning.
- **Localhost only.** Ollama has no sign-in of its own, so it listens only on the server itself and is never exposed on the network (BA-176).
- **Cloud models are optional.** An admin adds one with its API key in an environment variable (BA-178); the person can then switch to it in the chat (BA-146).
- **Sizing.** The instructions state minimum and recommended hardware: roughly 6 to 8 GB of free memory for qwen3:8b, and a GPU for teams drafting at the same time, since one Ollama instance answers a few requests at once and queues the rest. A cloud model is the alternative for large teams.
- **Testing.** Tests use a scripted fake model and recorded Ollama responses; a live check runs against Ollama when it is present. Live tests against cloud models come later (IDEA-022).

## Alternatives considered

| Option | Pros | Cons |
| --- | --- | --- |
| **Official SDKs (chosen)** | The provider fixes bugs and security issues and keeps up with API changes; maintained streaming, retries and types; the OpenAI SDK's base URL covers local runners and gateways | Two dependencies (and three small transitive ones) to keep current; supply-chain risk, reduced by pinning, the lockfile and audits; more code than we use |
| Two connectors on Node's built-in fetch | No new dependency; full control of streaming and token counts | We write and own the stream parsing, retries and error handling, and every provider API change |
| A multi-provider library (for example the Vercel AI SDK) | Many providers at once | One large dependency tree; hides provider features such as Claude's prompt caching and exact token counts |

## Consequences

- Version 2 makes the OpenAI-compatible connector, pointed at the local Ollama, the path every installation uses first; the Anthropic connector is used once an admin adds a Claude key.

- When ST-031 is built, `packages/core` (or a new connectors package) adds the two SDKs at exact versions, the DS-004 T-10 test that lists approved dependencies adds them and names this ADR, and CI gains the dependency audit.
- Connector tests run against recorded provider responses, plus an optional live check per provider that is skipped without credentials and never weakens a threshold.
- Anthropic describes its OpenAI-compatible endpoint mainly for trying Claude, so Claude always goes through the Anthropic connector.

## Reversibility

Medium. The SDKs are confined to two connector files behind one contract, so replacing either with fetch-based code or another library changes those files only.
