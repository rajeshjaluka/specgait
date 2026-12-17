---
id: FND-001
type: foundation
title: Project constitution
version: 6
status: approved
owner: rajeshjaluka
---

# FND-001 Project constitution

Agents load this file at the start of every run. Keep it under two pages, and remove any rule an agent cannot act on.

## Principles

- **Artifact first.** A step is done when its artifact exists, is linked to its parent, and is approved.
- **The spec is the source of truth.** Designs, tests, evals and code all derive from the Behavioral Assertions.
- **Fail fast and cheap.** Feasibility checks, low-fidelity design and skeleton prototypes come before expensive work.
- **Humans gate, agents draft.** Each phase has an autonomy level, set in FND-003.
- **Everything is traceable.** Every artifact links to its parent and children.
- **Close the loop.** Production signals create new epics.
- **Domain-neutral core.** Software-specific rules belong in a workflow template, not in the core.

## Technology choices

| Choice | Value |
| --- | --- |
| Language and runtime | TypeScript (strict mode) on Node.js 26 LTS |
| Storage format | Markdown files with a YAML front-matter header, in git |
| Test framework | Vitest |
| Package manager | pnpm, as a workspace (ADR-001) |
| Formats and validation | Written in TypeSpec, built into JSON Schema, checked with ajv (ADR-003) |

## Repository conventions

- **ID prefixes:** FND foundation, EP epic, ST story, BA behavioral assertion, DS design, ADR decision record, EV test or eval, INC increment, REL release, SIG production signal, NFR non-functional requirement, OQ open question, IDEA solution idea (with its feasibility scorecard), SPK spike report, SPR sprint scope, ISS issue, WF workflow definition (ADR-005), APR approval, RUN agent run. An ID is never reused.
- **ID format:** numbers are zero-padded to three digits so files sort correctly. Stories and assertions are numbered within their parent:
  - Epic: `EP-001`
  - Story: `ST-001-001` (epic 001, story 001)
  - Assertion: `BA-001-001-001` (epic 001, story 001, assertion 001)
  - All other types are numbered globally: `FND-001`, `DS-001`, `ADR-001`, `EV-001`.
- **File names:** the lowercase ID, then a short slug, for example `st-001-001-create-artifacts.md`.
- **Templates:** `templates/` holds the formats for approval and run records.
- **Folders:** `docs/` (the workflow description), `templates/`, `foundation/`, `epics/ep-NNN/` (with `stories/`, `assertions/`, `evals/`), `designs/`, `adrs/`, `sprints/sprint-NNN/`, `spikes/spk-NNN/` (spike report, code and results), `approvals/`, `runs/`, `schemas/` (TypeSpec sources in `src/`, generated JSON Schema in `v1/`, ADR-003), `workflow/` (the workflow definition WF-001 in `wf-001/`, versioned like any artifact, ADR-005; plain examples in `examples/`), `packages/` (`core`, `cli`, later `server`, ADR-001). Links, not folders, carry relationships.
- **Header:** every artifact starts with front matter containing `id`, `type`, `title`, `version`, `status`, `owner` and its link fields (`derives_from`, `verifies`, `implements`, `supersedes`, `caused_by`, `governed_by`).
- **Create files as work happens.** Do not commit empty placeholder files.

## Coding standards

- Formatting and linting: Biome for both.
- Names say what a thing is; no abbreviations an outside contributor would not know.
- Errors are reported with the field or rule that failed, never swallowed.
- No new dependency without an ADR.

## Testing rules

- Every Behavioral Assertion has at least one test or eval that `verifies` it.
- Tests are written before the code they check.
- No test or threshold is removed or weakened without approval, recorded in `approvals/`.

## Review rules

- Every change goes through a pull request. No direct commits to `main`.
- A Reviewer Agent and a human both review each pull request.
- A status change happens only in a pull request, and its approval is recorded as a file in `approvals/`.
- Files in `approvals/` and `runs/` are append-only: never edit or delete an existing one.

## Decision rules

- Agents present options and wait for the owner's choice before making a decision or starting a design. This covers ideas (Step 2.1), down-selection (Step 3.3), architecture options (Step 4.1) and any choice an agent would otherwise make on its own.
- Options are shared for review first, with a recommendation and its reasons. The design or decision record is written only after the owner has chosen.
- Every option comes with its pros and cons, including the recommended one, wherever options are presented: in open questions, design and architecture options, decision cards and messages (owner's instruction, Dec 15, 2026).
