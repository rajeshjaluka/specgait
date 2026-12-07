---
id: RUN-002
type: run
agent: coding-agent
tool: Claude Code
model: claude-opus-5-5
step: "1.1-1.6"
epic: EP-001
triggered_by: rajeshjaluka
started: 2026-12-07T17:52:00Z
finished: 2026-12-07T18:05:00Z
inputs: [FND-001@1, FND-002@1, FND-005@1, "Bootstrap Pack Part 2"]
outputs: [EP-001@1, ST-001-001@1 to ST-001-007@1, 40 assertions BA-001-*, NFR-001@1 to NFR-006@1, OQ-001@1 to OQ-007@1, EV-001@1 to EV-016@1, FND-002@2]
tokens_in: 60000
tokens_out: 12000
cost_usd: null
measured: false
---

# RUN-002 Draft the EP-001 spec (Steps 1.1 to 1.6)

## Prompt

Turn Part 2 of the Bootstrap Pack into EP-001 artifacts using the ID and header rules in FND-001, fix the issues found in review, and write the proposed answers to the open questions into the assertions.

## Tool calls and files changed

A generator script wrote every file under `epics/ep-001/`; the script was then removed.

## Decisions the agent made

- Renumbered to the FND-001 scheme: ST-1 became ST-001-001, BA-1.1 became BA-001-001-001, OQ-1 became OQ-001, NFR-1 became NFR-001, EV-S1 became EV-001.
- Drew the Problem Context Graph as a Mermaid diagram, because the original image did not transfer.
- Renamed the eval fixture's artifacts to fx-epic, fx-story and so on, so they cannot be confused with real IDs.
- EV-013 (was EV-S13) now removes the verifies link instead of deleting an artifact, which no assertion allows.
- BA-001-005-002 (was BA-5.2) now covers chains through any link that carries staleness, which EV-002 already expected.
- Wrote the proposed answers to OQ-001 to OQ-007 into the affected assertions, marked with the question ID. This added BA-001-004-009 (owner self-approval), so there are 38 assertions, and EV-014 and EV-015 to test the rejection and owner rules.
- Put NFR and OQ files at the epic's top level, since FND-001 defines no folder for them.
- Added an initial risk register to the epic file (Step 1.5).

## Measurement note

Tokens are an estimate (about 4 characters per token); the agent cannot read its own meter.

## Revision after the owner's answers

- OQ-002 to OQ-007: proposed answers accepted.
- OQ-001: the owner replaced rejection with two outcomes, return with feedback and park, so that no idea is lost. This rewrote BA-001-004-008 and BA-001-003-002, added BA-001-003-005 (reactivate) and BA-001-004-010 (park), extended BA-001-006-004 and BA-001-007-001, rewrote EV-014 and added EV-016. The spec now has 40 assertions and 16 seed evals.
- The new parked status needs FND-002 version 2 (Status, Parked and Feedback rows), which the tech-lead group approves in the same pull request.
- FND-001, FND-003, FND-004 and FND-005 are set to approved: APR-001 approved them, but the merge left them at proposed.
- `docs/workflow.md` and `templates/approval.md` are updated for the new outcomes, and to say the approval commit also sets status to approved.
