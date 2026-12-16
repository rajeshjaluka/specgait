---
id: DS-010
type: design
title: Sprint 002 test and eval baseline (EP-003)
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [SPR-002, DS-008, DS-009, DS-005]
governed_by: [FND-001, FND-005]
---

# DS-010 Sprint 002 test and eval baseline, EP-003 part (Phase 5)

The locked definition of "done" for EP-003 in Sprint 002. EP-002 runs its own Phases 2 to 5 in parallel; its tests are added as version 2 of this baseline when it reaches Phase 5. After this baseline is approved, removing or weakening a test or threshold needs an approval recorded in `approvals/` (FND-001).

## Test design choices (owner, Dec 16, 2026)

| Choice | Decision |
| --- | --- |
| Where tests written before their code live | In the normal suite, as **pending** tests (`pending(...)` from `packages/core/test/support/pending.ts`). They never fail on `main`. The build pull request for each story turns its tests on by changing `pending` to `it`, and they must pass before it merges. A test still pending at sprint end shows that code is missing. Chosen over a separate "waiting" suite and over expected-failure markers. |
| How CI watches pending tests | `pnpm test:pending` lists pending tests by story on every run, and fails if a test is pending outside an EP-003 story (Sprint 001 tests may never be skipped, L-006), if any test fails, or, with `--sprint-end`, if any test is still pending. |
| How a test points to what it checks | As in DS-006: the ID starts the test name. `pnpm coverage:spec` now also covers EP-003's active assertions and evals, the DS-009 threats and the DS-008 commands, and counts a pending test as named. |
| Test data | Real git repositories made with the `git` command (`support/git-repo.ts`, a bare origin and a clone), like SPK-002, and SpecGait data made through the library (`support/ep003.ts`). The test team adds `ben` (developer) and `cy` (business user). |
| Library and command line | Every assertion, eval and threat through the library; one command-line test per DS-008 command for `--json` output and exit codes. |

To make pending tests compile, the library declares the EP-003 operations (`Increments` in `types.ts`), each answering `not_implemented` until its story is built.

## What the suite covers

| Source | Items | Tests | Where | Story |
| --- | --- | --- | --- | --- |
| BA-003-001-003 to -005 | 3 | 3 | `branches.test.ts` | ST-003-001 |
| BA-003-002-001 to -004 | 4 | 4 | `settings.test.ts` | ST-003-002 |
| BA-003-003-001 to -004 | 4 | 4 | `increments.test.ts` | ST-003-003 |
| BA-003-004-001 to -006 | 6 | 6 | `increments.test.ts` | ST-003-004 |
| BA-003-005-001 to -005 | 5 | 5 | `size.test.ts` | ST-003-005 |
| BA-003-006-001 to -003 | 3 | 3 | `size.test.ts` | ST-003-006 |
| BA-003-007-001 to -004 | 4 | 4 | `issues.test.ts` | ST-003-007 |
| Evals EV-034, EV-035, EV-037 to EV-046 | 12 | 12 | with their stories | |
| Threats T-12 to T-16 (DS-009) | 5 | 5 | `branches.test.ts`, `settings.test.ts`, `issues.test.ts` | |
| NFR-014 size check under 5 s | 1 | 1 | `size.test.ts` | ST-003-005 |
| Commands (DS-008) | 13 | 11 tests naming all 13 | `packages/cli/test/cli-ep003.test.ts` | |
| **Total** | | **58 pending** | | |

Parked items (BA-003-001-001, BA-003-001-002, EV-036) have no tests until they are reactivated.

## Thresholds

| What | Threshold | Source |
| --- | --- | --- |
| Assertions, evals, threats, commands | Every active one has a test; `pnpm coverage:spec` fails otherwise | FND-001 testing rules |
| Evals | Pass only if every expected result holds | EV-034 to EV-046 |
| Size check | Under 5,000 ms for 5,000 lines in 500 files | NFR-014, DS-005 version 4 |
| Sprint end | No test pending | This baseline |

## State at this baseline

`pnpm test` on Dec 16, 2026: **143 tests: 85 passing, 58 pending, 0 failing**, plus the 2 budget tests passing. `pnpm test:pending` lists 58 pending tests across the 7 EP-003 stories and the command tests.

## Changes made with this baseline

- EV-035 version 2: its refusal code is `agent_cannot_delete` (DS-008), not `agent_cannot_decide`.

## Candidate story

The owner's idea, for a later epic: SpecGait itself treats a pending test as a coverage gap, for example in the readiness report, so teams using test-first work see code that is still missing.
