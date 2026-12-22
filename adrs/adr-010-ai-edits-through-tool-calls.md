---
id: ADR-010
type: adr
title: AI changes reach the draft as validated suggestions through tool calls
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [IDEA-018, OQ-034, ST-034]
governed_by: [FND-001, FND-004]
drivers: [BA-154, BA-155, BA-156, BA-164, BA-174]
decision: the AI proposes changes only by calling a "suggest a section edit" tool, with a targeted replacement or full section text; SpecGait validates each call and shows it as a suggestion the person accepts; models without tool use fall back to a structured block in plain text
alternatives: [a structured block in plain text only, the AI returns the whole revised draft]
reversibility: medium
dependencies: []
---

# ADR-010 AI changes reach the draft as validated suggestions through tool calls

## Context

IDEA-018 (adopted in Phase 2) says the AI never writes files: its changes go through SpecGait's core, like a person's. OQ-034 decided that each AI change arrives as a suggestion the person must accept. DS-012 v2 shows suggestions beside a section with Accept and Decline.

The owner asked which option Claude's own chat tools follow (Dec 22, 2026). Claude Code and the Claude apps have the model call tools: a targeted edit that replaces an exact piece of text (refused when the text is missing or matches more than once), a full rewrite used rarely, and a harness that checks each call before it runs.

## Decision

Chosen by the owner on Dec 22, 2026 ("yes" to option A with the refinement):

- The AI gets SpecGait tools generated from the schemas: read the draft or a linked artifact in its context (ST-035), and **suggest a section edit**.
- A suggestion names the section and carries either a **targeted replacement** (exact old text and new text; refused if the old text is missing or appears more than once) or the **full new text** of that section. It may carry a short reason.
- SpecGait validates each call: the section exists in the template, the draft is one the person may edit (BA-156), and the result still fits the schema. A refused call goes back to the model as an error, so it can correct itself within the step budget (BA-165).
- Valid suggestions are kept **beside the draft**, in the working copy, not in the artifact file. Accept applies one through the same core path as a person's edit; Decline drops it. Both are recorded in history and the turn's run record (BA-164). Versions follow the team's draft-versions setting (BA-174).
- **Fallback:** for a model without tool use, the prompt asks for the same suggestion as a fenced JSON block, which SpecGait parses and validates the same way; anything unparseable is shown as plain chat text and changes nothing.

## Alternatives considered

| Option | Pros | Cons |
| --- | --- | --- |
| **Tool calls, with a plain-text fallback (chosen)** | The AI cannot bypass validation or history; targeted edits keep suggestions small and easy to review; matches how Claude's own tools work | Two paths to test; needs tool use for the main path |
| A structured block in plain text only | Works with any model; one path | Parsing breaks more often; no protocol-level error feedback to the model |
| The AI returns the whole revised draft; SpecGait splits the difference into suggestions | Simplest prompt | More tokens per turn; the AI may quietly change sections nobody asked about; noisy suggestions |

## Consequences

- The connector contract of ADR-009 carries tool definitions and tool calls for both providers.
- Tests cover: a targeted edit applied, a missing or ambiguous match refused, an edit outside the person's draft refused, the fallback block parsed, and unparseable output leaving the draft unchanged.

## Reversibility

Medium. The tool definitions and the fallback parser are confined to the AI turn handler; the suggestion store and accept path are shared with people's edits.
