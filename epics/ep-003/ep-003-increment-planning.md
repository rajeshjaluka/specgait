---
id: EP-003
type: epic
title: Increment planning and pull request grouping
version: 1
status: draft
owner: rajeshjaluka
governed_by: [FND-001, FND-003]
---

# EP-003 Increment planning and pull request grouping

**Status.** Draft placeholder from the owner's request on Dec 11, 2026, during Phase 6 of Sprint 001. Phase 1 (stories, assertions, evals) has not started; it goes through the normal Phase 1 gate before any work.

**Epic statement.** As a development team using SpecGait, we need to decide what goes into each pull request, with one PR per story as the default and the option to group chosen epics, stories, assertions or issues, so that every PR is small enough to be reviewed properly and still traces back to what it implements.

**Why.** Review quality drops sharply past about 200 to 400 changed lines per review (SmartBear's study at Cisco), and AI agents produce code faster than people can review it. A gate nobody reads is the failure SpecGait exists to prevent.

**Ideas.** IDEA-006.

**Stories (draft).** ST-003-001 Clean up branches after merge.
