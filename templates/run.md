---
id: RUN-NNN
type: run
agent: coding-agent       # coding-agent | reviewer-agent | other
tool: Claude Code         # the product or harness used
model: model-id
step: "1.2"               # workflow step that triggered the run
epic: EP-NNN
triggered_by: rajeshjaluka
started: YYYY-MM-DDTHH:MM:SSZ
finished: YYYY-MM-DDTHH:MM:SSZ
inputs: []                # artifact IDs and versions given to the agent
outputs: []               # artifact IDs and versions the agent produced
tokens_in: 0
tokens_out: 0
cost_usd: 0
measured: true            # false when tokens or cost are estimates
---

# RUN-NNN <one-line summary>

## Prompt

The instruction given to the agent, or a link to it.

## Tool calls and files changed

A short list.

## Decisions the agent made

Anything it chose without being told, so a reviewer can check it.

<!-- Rules: one file per run. Never edit or delete an existing run record. -->
