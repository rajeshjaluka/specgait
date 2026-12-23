---
id: DS-013
type: design
title: EP-005 test and eval design
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005, ADR-009, ADR-010, DS-012]
governed_by: [FND-001, FND-005]
---

# DS-013 EP-005 test and eval design (Phase 5)

How EP-005 "Author artifacts with AI" will be tested. The owner chose the approach on Dec 22 and 23, 2026. The pending tests themselves are written next, in their own pull request under this design, and become the locked baseline when that pull request is approved (FND-001).

## How AI turns are tested

| Layer | What it is | Runs | Gates a merge |
| --- | --- | --- | --- |
| **1. Scripted fake model** | A test connector behind the ADR-009 contract that returns fixed replies, tool calls, malformed output, errors and token counts, turn by turn | Every test run, in CI | Yes |
| **2. Recorded Ollama responses** | Real streamed responses from the local default model (ADR-009 v2), captured once and replayed through the real OpenAI SDK | Every test run, in CI | Yes |
| **3. Live Ollama check** | One short conversation against a running Ollama with the configured model: answer, tool call, fallback | On demand, when `SPECGAIT_LIVE_BASE_URL` and `SPECGAIT_LIVE_MODEL` are set; skipped otherwise | No |
| Later: cloud models | Live checks and recordings for the Anthropic connector and hosted providers | IDEA-022 | No |

Recordings hold no keys or personal data (FND-004); re-recording is a reviewed pull request. A failing live check is reported, not hidden; it may be the model rather than SpecGait, so it is investigated before the code is changed.

## What the suite will cover

The assertion ID starts each test name, as in DS-006 and DS-010, so `pnpm coverage:spec` can be extended to EP-005.

| Story | Assertions | Main layer | Notes |
| --- | --- | --- | --- |
| ST-030 Workflow steps and who they invite | BA-141 to BA-143 | Library | No model calls |
| ST-031 Choose the team's AI model | BA-144 to BA-146 | 1, 2 | Default and allowed models, switches recorded |
| ST-032 Kick off a sprint | BA-147 to BA-149 | Library | Step-by-step invites and the kickoff heads-up (OQ-032) |
| ST-033 Workflow tree | BA-150 to BA-152 | Library, screen | |
| ST-034 Draft in a conversation | BA-153 to BA-157, BA-174 | 1, 2 | Suggestions: targeted edit applied, missing or ambiguous match refused, edit outside the person's draft refused, fallback block parsed, unparseable output changes nothing (ADR-010); draft-versions setting |
| ST-035 See what the AI reads | BA-158 to BA-160 | 1 | The exact context sent is shown and recorded |
| ST-036 Ask for options | BA-161 to BA-163 | 1 | Options not picked go to the backlog |
| ST-037 Record AI turns within budget | BA-164 to BA-167 | 1, 2 | Token counts from recordings; the step budget stops a turn (FND-004) |
| ST-038 Draft alongside others | BA-168 to BA-173 | Library, screen | One editor at a time with hand-over (OQ-033) |
| ST-039 Install with a local model | BA-175 to BA-179 | 1, 2, 3 | Localhost-only check, model check on save (embedding-only refused, no tool call warned), hardware warning |
| NFR-016 Model-agnostic | | 1, 2 | Same tests through both connectors with the fake model |
| NFR-017 Model keys stay secret | | 1 | A planted key never appears in artifacts, run records, logs or prompts |
| NFR-018 Responsive drafting | | 1 | SpecGait's own time per turn under 300 ms at the 95th percentile, model time excluded |
| NFR-019 Accessible authoring | | Screen | Automated accessibility checks on the authoring screen |

## Evals (on demand, not in CI)

A small eval set, run against the configured model with layer 3, measures quality rather than correctness:

1. **Stays in scope:** asked to change one section, the AI suggests edits to that section only.
2. **Uses the tool:** the AI proposes changes through the suggestion tool, not as loose text.
3. **Follows the template:** a drafted story has every template section filled.

Each eval has fixed prompts and a pass rule, and its results are recorded as a run with the model's name, so teams can compare local models before choosing one (ADR-009 v2). Evals are written with the pending tests.

## Thresholds

| What | Threshold | Source |
| --- | --- | --- |
| Assertions and NFRs | Every active one has a test | FND-001 testing rules |
| Merges | Layers 1 and 2 pass; layer 3 and evals never block | This design |
| SpecGait's time per turn | Under 300 ms at p95, model excluded | NFR-018 |
| Secrets | Zero occurrences of a planted key | NFR-017, FND-004 |
