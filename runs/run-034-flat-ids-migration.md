---
id: RUN-034
type: run
agent: coding-agent
tool: Claude Code
model: claude-opus-5-5
step: "1.2"
epic: EP-004
triggered_by: rajeshjaluka
started: 2026-12-21T18:25:00Z
finished: 2026-12-21T18:50:00Z
inputs: [FND-001@6, WF-001@4, ST-026@1, OQ-027@1, OQ-028@1]
outputs: [FND-001@7, WF-001@5]
tokens_in: 150000
tokens_out: 30000
cost_usd: null
measured: false
---

# RUN-034 Renumber stories and assertions, and give each type its own folder

## Prompt

"Renumber existing IDs, update the folder structure, and move files if necessary."

## Tool calls and files changed

- A one-off script, not kept, renumbered 28 stories (ST-001 to ST-028) and 133 assertions (BA-001 to BA-133) in their old order. It rewrote IDs, file names and paths in every Markdown file outside `approvals/`, `runs/` and `fixtures/`, and in test titles and code comments. Test data and fixtures keep nested IDs, because they test the engine's nested numbering, which stays available to other workflow definitions.
- Each renumbered file lists its old ID in `former_ids`; `docs/id-map.md` lists all 161 pairs.
- Files moved from `epics/ep-NNN/` to `stories/`, `assertions/`, `evals/`, `nfrs/`, `open-questions/` and `ideas/`. Each epic folder now holds only its epic.
- `scripts/spec-coverage.ts` finds an assertion's or eval's epic through its links instead of its ID or folder; it still checks the same 69 assertions and 28 evals. `scripts/pending-report.ts` names EP-003's stories by their new IDs.
- FND-001 version 7, `docs/workflow.md`, and WF-001 version 5 (saved and submitted with `specgait`).
- APR-046 and APR-047.

## Decisions

Renumbering, type folders and moving every type came from the owner. Keeping nested numbering in the engine for other workflow definitions, and leaving test fixtures unchanged, were the agent's.

## Measurement note

Tokens are an estimate.
