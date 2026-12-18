---
id: DS-008
type: design
title: EP-003 command contract
version: 3
status: proposed
owner: rajeshjaluka
derives_from: [DS-007, DS-002]
governed_by: [FND-001, FND-002, FND-003]
---

# DS-008 EP-003 command contract

The full command contract for EP-003 (Step 3.4), using the options the owner chose in DS-007: 1A, 2A and 3A. It extends DS-002, the EP-001 contract: the conventions of DS-002 sections 3 to 5 apply to every command below: `--json`, `--repo`, `SPECGAIT_ACTOR` and `SPECGAIT_AGENT`, the result envelope and the exit codes. Git only, no host token (OQ-018, NFR-013, NFR-015).

## 1. Team settings

A `settings` block in the workflow definition (BA-003-002-002 to BA-003-002-004):

```yaml
settings:
  increments:
    default: story            # story | epic | assertion | custom
    max_changed_lines: 400    # whole number above zero
    exclude: [pnpm-lock.yaml, "**/*.snap", linguist-generated]   # linguist-generated reads .gitattributes (OQ-019)
```

- With no `settings` block, the default is `story` (BA-003-002-001), the budget is 400 lines and only lock files and `linguist-generated` paths are excluded.
- The workflow definition is a versioned artifact, WF-001 (ADR-005). A change is a new version, approved at the FND-003 gate and recorded in its history; only the latest approved version is in force.
- `specgait settings` shows the settings in effect. `specgait check` refuses a bad value with `invalid_setting`, naming the allowed values.

## 2. Commands

| Command | What it does | Assertions |
| --- | --- | --- |
| `specgait settings` | Show the team settings in effect | BA-003-002-001 to BA-003-002-003 |
| `specgait increment new [--implements ID...] [--branch B]` | Create an INC draft implementing exactly the named items, or one story by the default; records the branch (default: current) | BA-003-002-001, BA-003-003-001, BA-003-003-002, BA-003-007-003 |
| `specgait increment plan <SPR-ID>` | Write `sprints/sprint-NNN/plan.yaml`: one entry per grouping unit in build order, plus a `left_out` list; saves nothing else | BA-003-004-001, BA-003-004-002, BA-003-004-004 |
| `specgait increment plan <SPR-ID> --check` | Re-check an edited `plan.yaml`: every item once, buildable order, no cycle; changes nothing | BA-003-004-003 |
| `specgait increment plan <SPR-ID> --save` | Check, then create one INC draft per entry (and stacks where marked) | BA-003-004-003, BA-003-004-005 |
| `specgait increment split <INC-ID>` | Create a new increment for the rest that `follows` this one, making a stack | BA-003-004-005 |
| `specgait increment reason <INC-ID> "<text>"` | Record why the increment may exceed the review-size budget | BA-003-005-004 |
| `specgait increment size [INC-ID] [--base REF]` | Count added plus removed lines from the merge base, less excluded paths; warn over budget; always exits 0 unless git fails | BA-003-005-001 to BA-003-005-005 |
| `specgait increment describe [INC-ID]` | Print the pull request description | BA-003-006-001 to BA-003-006-003 |
| `specgait branches` | Report remote branches: offered (merged, squashed or rebased, with the default-branch commit) or kept (with the reason); changes nothing | BA-003-001-003, BA-003-001-004 |
| `specgait branches --delete <branch>...` | Delete the named branches, only if every one is offered | BA-003-001-003 |
| `specgait sync` | Switch to the default branch, pull, and prune deleted remote branches | BA-003-001-005 |
| `specgait new issue "<title>" --affects <ID>...` | Create an ISS draft with `affects` links; one issue per gate when the targets' gates differ, joined by `shares_cause` (ADR-007) | BA-003-007-001, BA-003-007-002 |
| `specgait test import <file> [--commit SHA]` | Record the results in a Vitest, Jest, SpecGait JSON or JUnit XML report, matched by the ID each test name starts with; source `file` | BA-003-006-002, OQ-026 |
| `specgait test record <ID> <pass\|fail\|skipped> [--commit SHA]` | Record one result by hand; source `manual` | BA-003-006-002, OQ-026 |
| `specgait test run [--agent]` | Run the approved `settings.tests.run` command (source `tool`), or `settings.tests.agent` (source `llm`, with the agent's name), without a shell, then record its report | BA-003-006-002, OQ-026 |

Without an INC-ID, `size` and `describe` use the INC recorded for the current branch. `trace` shows issues through their `affects` links (BA-003-007-004).

## 3. Rules

- **Increment items** must be approved; anything else is refused with `item_not_ready`, naming each item and its status (BA-003-003-002). An epic expands to its stories not yet implemented by a merged increment (BA-003-003-003).
- **Stacks:** an item already in an open increment makes the new increment the next part of that stack (BA-003-003-004). Each part `follows` the one before it, at most one increment follows any increment, and "part n of m" is worked out, not stored (ADR-007); a story counts as implemented only when the last part merges (BA-003-004-006).
- **Plan file:** `plan.yaml` lists entries in build order, each with its items and an optional `split` count. A person may move items, reorder entries or mark a split; `--check` and `--save` refuse with `plan_invalid` and list each problem (`item_missing`, `item_twice`, `order`, `cycle`).
- **Size report:** the count, the budget, the excluded paths and the largest files; for an over-budget INC with more than one story, a suggested split by story with an estimate each; for a stack part, "part n of m".
- **Branch deletion:** refused with `agent_cannot_delete` when `SPECGAIT_AGENT` is set; with `not_allowed_to_delete` unless the actor is the author of the branch's commits or a developer-group member (OQ-021); with `branch_not_offered` if any named branch is not offered. Nothing is deleted when any branch is refused.

## 4. New refusal codes

`invalid_setting`, `item_not_ready`, `plan_invalid`, `agent_cannot_delete`, `not_allowed_to_delete`, `branch_not_offered`, `not_a_git_repository`, `git_too_old` (git older than 2.34, ADR-006), `issue_gates_differ` (reserved for a later team setting that refuses instead of splitting).

Sprint 002 tests will name these commands; the Sprint 001 coverage check reads DS-002 only, so it is unchanged.

## Change log

- Version 2 (Phase 4): stacks use a `follows` link (OQ-024, ADR-007); settings live in the versioned workflow definition WF-001 (OQ-022, ADR-005); `new issue` splits by gate (OQ-025); new codes `git_too_old` and `issue_gates_differ`.
- Version 3 (Phase 6, ST-003-006): test results from four sources, as the owner chose in OQ-026: `test import`, `test record` and `test run [--agent]`. Each result is a `test_recorded` history line on the test or eval artifact, and the pull request description shows the latest one for the branch's commit with its source.
