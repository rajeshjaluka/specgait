---
id: OQ-026
type: open-question
title: How test results reach SpecGait
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003, ST-003-006]
affects: [BA-003-006-002, EV-044]
---

# OQ-026 How test results reach SpecGait

**Context.** A pull request description lists the tests and evals that verify an increment's items, and whether each passes (BA-003-006-002). The owner chose to support four ways of getting results, all in ST-003-006 (Dec 17, 2026):

1. A test tool runs and someone uploads its results file.
2. A developer configures SpecGait to run a test tool and read its results.
3. A developer records a result by hand.
4. SpecGait is configured to have an LLM run the tests and report the results.

Five design questions follow. Each option has its pros and cons; the recommended one is marked. Write the chosen option after **Decision** under each question.

## Q1. Where a result is kept

| Option | Pros | Cons |
| --- | --- | --- |
| **A. A `test_recorded` line in the history of the test or eval artifact (recommended).** Fields: outcome (pass, fail or skipped), source (file, tool, manual or llm), the commit tested, who recorded it, and when. | Audited and tamper-evident like every other record. One format for all four ways. Shown in `specgait history`. | Every recording changes a file in the repository, so results are committed. A schema change (DS-005 version 6). |
| B. A plain results file per commit, such as `results/<commit>.json`. | Light. CI can write one without touching artifact history. | Not tamper-evident, so a result can be edited unnoticed. A second store to keep in step. |
| C. Only in the pull request description, never stored. | Nothing new to store. | No record of what passed. A later description can't reuse it. |

**Decision.** Option A: a `test_recorded` line in the history of the test or eval artifact.

## Q2. How a result is matched to a test or eval

| Option | Pros | Cons |
| --- | --- | --- |
| **A. The test's name starts with the SpecGait ID, as in this repository (`EV-044 ...`, `BA-003-006-001 ...`) (recommended).** | Already how this repository names tests. Works for any tool. | Tests not named this way are ignored and listed as unmatched. |
| B. A mapping file from test names to IDs. | Works with any existing names. | One more file to keep up to date by hand. |

**Decision.** Option A: the test's name starts with the SpecGait ID.

## Q3. Which result file formats are read (ways 1, 2 and 4)

| Option | Pros | Cons |
| --- | --- | --- |
| A. JUnit XML only. | The most common CI format; almost every tool writes it. | Needs an XML parser: a new dependency and an ADR, or a hand-written parser that is easy to get wrong. |
| B. JSON only: the Jest and Vitest JSON report, plus a small SpecGait JSON format. | No new dependency; the JSON parser is built in. | Some tools only write JUnit XML. |
| **C. JSON now, as in B, and JUnit XML through a dependency chosen in a new ADR in this story (recommended).** | Covers nearly every tool. The dependency goes through the ADR rule (FND-001). | A larger pull request, which you accepted for this story. |

**Decision.** Option C: JSON now, and JUnit XML through a dependency chosen in a new ADR in this story.

## Q4. How SpecGait runs a test tool (way 2)

| Option | Pros | Cons |
| --- | --- | --- |
| **A. A command and report path in the team settings (WF-001), approved by the tech-lead group; SpecGait runs it without a shell and then reads the report (recommended).** | Only an approved command can run. No new dependency. Settings history shows who changed it. | SpecGait runs project code on the machine where it runs. On the shared server this needs a sandbox (EP-002). |
| B. Any command given on the command line. | Flexible. | Anyone could make SpecGait run anything. |

**Decision.** Option A: a command and report path in the team settings, run without a shell.

## Q5. How an LLM runs the tests (way 4)

| Option | Pros | Cons |
| --- | --- | --- |
| **A. SpecGait starts a configured agent command (for example Claude Code) in the same way as Q4 A. The agent runs the tests and writes a report, and the results are recorded with source `llm` and the agent's name (recommended).** | No API keys inside SpecGait (NFR-013). No new dependency. Results are clearly marked as LLM-reported. | Depends on an agent tool being installed and signed in where SpecGait runs. |
| B. SpecGait calls an LLM API itself. | Self-contained. | An API key in SpecGait's settings or environment (against NFR-013's spirit), a new dependency and an ADR, and SpecGait would need its own test-running prompt. |

**Decision.** Option A: SpecGait starts a configured agent command; results are recorded with source `llm` and the agent's name.

## Showing results

In every option, the description shows each test's latest result for the increment's branch commit, with its source, for example `EV-044 ...: pass (CI report)` or `EV-050 ...: pass (reported by claude-code, an LLM)`. A test with no result shows `not run`.

**Decision (all questions).** The owner chose all five recommendations on Dec 17, 2026.

**Effect on the spec (added by the Coding Agent).** DS-005 version 6 adds the `test_recorded` history action and the `settings.tests` block (`run` and `agent`). DS-008 version 3 adds `specgait test import`, `specgait test record` and `specgait test run [--agent]`. ADR-008 chooses sax for JUnit XML. BA-003-006-002 and EV-044 are unchanged: the description now shows each result's source, or `not run`, or an older commit's result marked as such.
