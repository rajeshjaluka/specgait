---
id: SPR-002
type: sprint-scope
title: Sprint 002 scope
version: 2
status: approved
owner: rajeshjaluka
derives_from: [EP-003, EP-002]
---

# SPR-002 Sprint 002 scope (Step 2.4)

**Commitment.** RJ chose EP-003 and EP-002 for this sprint (decision card, 2026-12-14).

- **EP-003:** all stories except the parked items, built as IDEA-006, IDEA-009 and IDEA-010 on the Sprint 001 library and command line.
- **EP-002:** all nine stories. EP-002 first goes through Phases 2 to 5 of its own (ideas and spikes, experience design, technical design, plan); its build order is set at its Phase 5 gate.

One pull request per story, as in Sprint 001. This makes Sprint 002 much longer than Sprint 001.

**EP-003 ranked backlog**, in build order:

| Rank | Story | Idea | Why this order |
| --- | --- | --- | --- |
| 1 | ST-003-001 Clean up branches after merge | IDEA-009 | Independent of the rest, smallest, and useful to SpecGait's own repository at once |
| 2 | ST-003-002 Set the team's grouping default | IDEA-006 | Every other increment story reads these settings |
| 3 | ST-003-007 Record an issue against an artifact | IDEA-010 | Adds a type increments can implement; schema work is best done early |
| 4 | ST-003-003 Group chosen items into one increment | IDEA-006 | Needs settings and the issue type |
| 5 | ST-003-004 Plan a sprint's increments | IDEA-006 | Builds on creating increments; adds stacks |
| 6 | ST-003-005 Keep each pull request within its review-size budget | IDEA-006 | Needs increments and stacks |
| 7 | ST-003-006 Describe a pull request from its increment | IDEA-006 | Uses everything above |

**Order of work.**

1. EP-003 Phase 3 (command design note), then its stories in the order above.
2. EP-002 Phases 2 to 5 run alongside the EP-003 builds, one gate at a time, so EP-002's design is ready when the EP-003 stories are done.
3. EP-002 stories, in the order its Phase 5 plan sets.

**EP-002 stories** (spec approved; order to be set at its Phase 5 gate):

| Story |
| --- |
| ST-002-001 See my review queue |
| ST-002-002 Review an artifact in context |
| ST-002-003 Record a review outcome |
| ST-002-004 See gate progress |
| ST-002-005 Rework and resubmit |
| ST-002-006 Revisit an earlier gate |
| ST-002-007 Browse and reactivate parked items |
| ST-002-008 Sign in with a known identity |
| ST-002-009 Configure role permissions |

**Parked ideas** (kept, not rejected):

| Idea | Reason | Reconsider when |
| --- | --- | --- |
| IDEA-007 Increments from commit trailers | No gate, no history, no stacks | As an optional shortcut that fills in an increment's links |
| IDEA-008 Delegate stacks to a stacking tool | Conflicts with git only (OQ-018) | With host support |

**Phase 3 for EP-003.** EP-003 has no screens, so Phase 3 covers only the command design: command names, options and output, reviewed as one short design note.

**Gate.** Phase 2 is approved by the business-and-developer group (per-role quorum 1): one approval file for each role. This gate also approves BA-003-001-003, BA-003-001-004 and EV-034 at version 2.
