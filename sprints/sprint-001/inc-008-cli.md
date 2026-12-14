---
id: INC-008
type: increment
title: "The specgait command-line tool"
version: 1
status: approved
owner: rajeshjaluka
derives_from: [SPR-001]
implements: [ST-001-001, ST-001-002, ST-001-003, ST-001-004, ST-001-005, ST-001-006, ST-001-007]
governed_by: [FND-001, DS-002, DS-005, DS-006]
---

# INC-008 The specgait command-line tool

## What it adds

- `packages/cli/src/index.ts`: every command in DS-002 section 4, built on commander (approved in ADR-003): `new`, `edit`, `save`, `diff`, `show`, `link`, `unlink`, `submit`, `approve`, `return`, `park`, `reactivate`, `confirm`, `impact`, `trace`, `coverage`, `readiness`, `history`, `check`, `init` and `merge-history`.
- Output: with `--json`, the DS-002 envelope with snake_case keys (DS-005); without it, the result as indented JSON, or `error <code>: <message>`.
- Exit codes: 0 success, 1 refused by a rule, 2 usage error, 3 not found, 4 integrity failure (`check` with problems).
- Who acts: `SPECGAIT_ACTOR`, or `SPECGAIT_AGENT` (and optionally `SPECGAIT_STEP`) for an agent, which is recorded as kind agent and can never decide.
- `init` registers the history merge driver in the local git config only. The driver runs `specgait merge-history`, so `specgait` must be on the PATH where git runs.
- Faster load: one directory pass finds artifact folders and their files, and each file is opened once. Loading 9,910 artifacts dropped from about 450 ms to about 340 ms in this container.
- CI now runs `pnpm test`, which must pass (DS-006). It runs the two budget tests on their own after the rest of the suite (`pnpm test:budgets`, DS-006 version 3), so they measure SpecGait rather than other tests competing for the CPU. `pnpm test:baseline` stays for reference.

## Test change

The CLI tests' Phase 5 wrapper treated any output containing `"not_implemented"` as the unbuilt stub. The coverage result has a `not_implemented` field (DS-005), so the wrapper now looks for the stub's error code, `"code":"not_implemented"`, only.

## Sprint 001 end state

`pnpm test`: **87 of 87 tests pass**, including both DS-005 budgets. `pnpm coverage:spec`: every assertion, eval, threat and command has a test.
