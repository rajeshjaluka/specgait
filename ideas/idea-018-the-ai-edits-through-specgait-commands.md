---
id: IDEA-018
type: idea
title: The AI edits drafts through SpecGait's own commands
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005]
addresses: [ST-034, ST-037]
---

# IDEA-018 The AI edits drafts through SpecGait's own commands

**Draft for Phase 2.** Written early at the owner's request (Dec 22, 2026); it is reviewed at the Phase 2 gate after EP-005's Phase 1 gate.

## Approach (Step 2.1)

The AI does not write files. It is given SpecGait's commands as tools (show, edit a section, list context) and every change goes through the same core library as the CLI, so validation, history and run records apply to AI edits exactly as to a person's.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Medium | Tool calls add tokens to each turn |
| Compute | Low | Same core library |
| Dependencies | Low | None beyond IDEA-017 |
| Security | Low | The AI can only call allowed commands on the one draft (BA-156) |
| Spec fit | In the spec | BA-154, BA-156, BA-164 |
| Effort | Medium | A tool schema per command |
| Confidence | Medium | Needs a model with tool use; small local models may struggle |

**Pros.** One path for every change; the AI cannot bypass rules.

**Cons.** Needs tool-use support in the chosen model; a plain-text fallback may be needed for small local models.

**Verdict.** Adopt, with a plain-text fallback for models without tool use, chosen by the owner on Dec 22, 2026 ("I accept your recommendations for the rest"). Each AI change arrives as a suggestion the person accepts (OQ-034).
