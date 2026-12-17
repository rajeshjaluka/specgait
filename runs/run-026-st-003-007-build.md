---
id: RUN-026
type: run
agent: coding-agent
tool: Claude Code
model: claude-opus-5-5
step: "6"
epic: EP-003
triggered_by: rajeshjaluka
started: 2026-12-17T19:26:00Z
finished: 2026-12-17T19:50:00Z
inputs: [SPR-002@2, ADR-007@1, IDEA-010, OQ-017, OQ-025, DS-008@2, DS-010@1]
outputs: [INC-011@1, WF-001@2]
tokens_in: 120000
tokens_out: 25000
cost_usd: null
measured: false
---

# RUN-026 Build ST-003-007: record an issue against an artifact

## Prompt

The owner approved PR 51. Build the next story in Sprint 002's order, ST-003-007.

## Tool calls and files changed

- WF-001 version 2 made with `specgait edit`, `save`, `submit` and `approve` on this repository.
- `packages/core/src/issue-policy.ts` (new); in `repo.ts`, issue gates, one gate per issue, `newIssue`, and `affects` as an issue's parent; in `workflow.ts`, the three ADR-007 link types (optional in a definition) and gates taken from a link.
- `specgait new issue` in `packages/cli/src/index.ts`.
- Tests turned on in `issues.test.ts` and `cli-ep003.test.ts`; `support/ep003.ts` corrected; fixtures regenerated.
- FND-001, INC-009 and INC-010 marked approved; INC-011, APR-039, APR-050.
- Ran lint, type check, schema and fixture drift, coverage, `pnpm test` (107 passing, 36 pending, budgets passing) and `pnpm test:pending`.

## Decisions the agent made

- An issue's gate phase is written `any`, since it takes the phase of what it affects.
- Issues are filed under the affected artifact's epic, as IDEA-010 says.
- `follows` gets its link rule with ST-003-004, which builds stacks.
- APR numbers 042 to 049 are left for EP-002, so this approval is APR-050.

## Measurement note

Tokens are an estimate.
