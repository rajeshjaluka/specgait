---
id: RUN-020
type: run
agent: coding-agent
tool: Claude Code
model: claude-opus-5-5
step: "6.3"
epic: EP-001
triggered_by: rajeshjaluka
started: 2026-12-14T22:48:00Z
finished: 2026-12-14T22:55:00Z
inputs: [DS-006@3]
outputs: [DS-006@4]
tokens_in: 15000
tokens_out: 3000
cost_usd: null
measured: false
---

# RUN-020 Median timing for the load budget test

## Prompt

Go with the median of 5 timed runs for the load-time test.

## Tool calls and files changed

- `packages/core/test/performance.test.ts`: the NFR-004 test does one warm-up run, then the median of 5 timed runs; its timeout is 30 s.
- DS-006 version 4, APR-030.
- Ran `pnpm test:budgets`: 2 of 2 passed (10.4 s in all).

## Decisions the agent made

- Left the approve test (NFR-003) at one timed run, because approving changes the repository and cannot be repeated on the same data. Disclosed in DS-006.

## Measurement note

Tokens are an estimate.
