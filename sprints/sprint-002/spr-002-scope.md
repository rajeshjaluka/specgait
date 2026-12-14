---
id: SPR-002
type: sprint-scope
title: Sprint 002 scope
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003]
---

# SPR-002 Sprint 002 scope (Step 2.4)

**Commitment (proposed).** All of EP-003 except the parked items, built as IDEA-006, IDEA-009 and IDEA-010 on the Sprint 001 library and command line. One pull request per story, as in Sprint 001.

**Ranked backlog**, in build order:

| Rank | Story | Idea | Why this order |
| --- | --- | --- | --- |
| 1 | ST-003-001 Clean up branches after merge | IDEA-009 | Independent of the rest, smallest, and useful to SpecGait's own repository at once |
| 2 | ST-003-002 Set the team's grouping default | IDEA-006 | Every other increment story reads these settings |
| 3 | ST-003-007 Record an issue against an artifact | IDEA-010 | Adds a type increments can implement; schema work is best done early |
| 4 | ST-003-003 Group chosen items into one increment | IDEA-006 | Needs settings and the issue type |
| 5 | ST-003-004 Plan a sprint's increments | IDEA-006 | Builds on creating increments; adds stacks |
| 6 | ST-003-005 Keep each pull request within its review-size budget | IDEA-006 | Needs increments and stacks |
| 7 | ST-003-006 Describe a pull request from its increment | IDEA-006 | Uses everything above |

**Not in this sprint.** EP-002 (review and feedback interface): its spec is approved, but it needs Phases 2 to 5 of its own, including experience design. Proposed for Sprint 003, so Sprint 002 stays a command-line sprint.

**Ideas recommended for parking** (kept, not rejected; you set their status at the gate):

| Idea | Reason | Reconsider when |
| --- | --- | --- |
| IDEA-007 Increments from commit trailers | No gate, no history, no stacks | As an optional shortcut that fills in an increment's links |
| IDEA-008 Delegate stacks to a stacking tool | Conflicts with git only (OQ-018) | With host support |

**Phase 3 for EP-003.** EP-003 has no screens, so Phase 3 covers only the command design: command names, options and output, reviewed as one short design note.

**Gate.** Phase 2 is approved by the business-and-developer group (per-role quorum 1): one approval file for each role. This gate also approves BA-003-001-003, BA-003-001-004 and EV-034 at version 2.
