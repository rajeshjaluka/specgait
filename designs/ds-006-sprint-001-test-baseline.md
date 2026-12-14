---
id: DS-006
type: design
title: Sprint 001 test and eval baseline
version: 4
status: approved
owner: rajeshjaluka
derives_from: [SPR-001, DS-002, DS-004, DS-005]
governed_by: [FND-001, FND-005]
---

# DS-006 Sprint 001 test and eval baseline (Phase 5)

The locked definition of "done" for Sprint 001 (all of EP-001). Phase 6 builds until every test here passes. After this baseline is approved, removing or weakening a test or threshold needs an approval recorded in `approvals/` (FND-001).

## Test design choices (owner, Dec 11, 2026)

| Choice | Decision |
| --- | --- |
| How a test points to what it checks | The ID starts the test name, for example `BA-001-001-001 creates version 1 as draft...`. `pnpm coverage:spec` reads the names. |
| Test data | Real artifact folders in `fixtures/` for the seed evals, which can be read like any artifact; small unit tests build their data with a helper. Both use `packages/core/test/support/fixture-writer.ts`, which does not use the code under test. |
| Library or command line | Every assertion through the library; one command-line test per command for `--json` output and exit codes. |

## What the suite covers

| Source | Items | Tests | Where |
| --- | --- | --- | --- |
| Behavioral Assertions BA-001-001-001 to BA-001-007-004 | 40 | 40 | `packages/core/test/{artifacts,links,lifecycle,approvals,staleness,reports,history}.test.ts` |
| Merge driver (ADR-002) | 2 behaviours | 2 | `history.test.ts` |
| Seed evals EV-001 to EV-016 | 16 | 16 | `evals.test.ts`, on the 10 fixtures in `fixtures/` |
| Threats T-1 to T-11 (DS-004) | 11 | 10, plus T-7 by review | `threats.test.ts`, `performance.test.ts` |
| Budgets (DS-005, NFR-003, NFR-004) | 2 end-to-end | 2 | `performance.test.ts`, 9,910 artifacts and 51,900 links |
| Schemas (DS-005) | 4 | 4 | `schemas.test.ts`: every fixture file matches the generated JSON Schema |
| Commands (DS-002) | 19 | 14 tests naming all 19 | `packages/cli/test/cli.test.ts` |
| **Total** | | **87** | |

| Threat | How it is checked |
| --- | --- |
| T-7 | Checked by review: `specgait init` writes only local git config (tested in "CLI init"), and git never runs a driver named only in `.gitattributes`. No automated test can show that cloning runs nothing. |

## Thresholds

| What | Threshold | Source |
| --- | --- | --- |
| Assertions, evals, threats, commands | Every one has a test; `pnpm coverage:spec` fails otherwise | FND-001 testing rules |
| Seed evals | Pass only if every expected result holds | EV-001 to EV-016 |
| Load, replay and trace | Median of 5 timed runs, after one warm-up run, under 1,400 ms (1,700 ms budget less 300 ms start-up) | DS-005, NFR-004 |
| Approve with stale propagation | Under 2,700 ms in the test (3,000 ms budget less 300 ms start-up) | DS-005, NFR-003 |
| Dependencies | Exactly the FND-001 toolchain plus the ADR-003 list | DS-004 T-10 |

EP-001 makes no model calls, so Step 5.2 has no model graders or hallucination checks; the seed evals are deterministic golden cases, and the business-user golden data are the EV files approved in Phase 1.

## State at this baseline

`pnpm test:baseline`, run on Dec 11, 2026: **87 tests: 80 waiting for the build, 5 passing, 0 failing for another reason.** The 5 that pass need no library (4 schema tests and the dependency check). Every other test fails with "not built yet", as Phase 5 requires. (Correction in version 2: the 2 budget tests did not run at this baseline, so the true count was 78 waiting, 5 passing and 2 not run.)

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request: lint and format (Biome), type check, the generated JSON Schema matches the TypeSpec, the committed fixtures match the fixture writer, `pnpm coverage:spec`, and `pnpm test:baseline`. Phase 6 replaces the last step with `pnpm test`, which must pass.

## Change log

- Version 2 (Phase 6, ST-001-005): The budget tests' setup built only 47,600 links, below the 50,000 its own check requires, so the setup failed and vitest skipped both budget tests from Phase 5 onwards. `pnpm test:baseline` counted only failed tests as unexpected, so the skip went unnoticed. The setup now links each eval to up to 6 earlier assertions (51,900 links), and `pnpm test:baseline` counts any test that did not run as unexpected. Both changes make the suite stricter; no test or threshold was removed or weakened.
- Version 3 (Phase 6, CLI): `pnpm test` runs the two budget tests on their own, after the rest of the suite (`pnpm test:budgets`). Run alongside 11 other test files on a shared CI runner, the trace budget test measured 1,873 ms on main on Dec 11 and about 1,040 ms on the next run, so it was measuring CPU contention, not SpecGait. Alone it takes about 650 to 700 ms against its 1,400 ms threshold. The thresholds are unchanged.
- Version 4 (Sprint 002, owner's decision on Dec 14, 2026): the load, replay and trace test does one warm-up run, then times 5 runs and checks their median against the unchanged 1,400 ms. A single run measured 1,408 ms on a GitHub runner for a pull request that changed only Markdown (PR #41), and passed on a re-run, so one sample was measuring runner noise. The median of several runs after a warm-up is the usual practice for timing tests. The approve test still times one run, because approving changes the repository and cannot be repeated on the same data; it has more headroom. No threshold changed.
