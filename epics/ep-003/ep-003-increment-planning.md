---
id: EP-003
type: epic
title: Increment planning and pull request grouping
version: 1
status: proposed
owner: rajeshjaluka
governed_by: [FND-001, FND-002, FND-003, FND-004]
---

# EP-003 Increment planning and pull request grouping

**Epic statement.** As a development team using SpecGait, we need to decide what goes into each pull request, with one pull request per story as the default and the option to group chosen epics, stories, assertions or issues, so that every pull request is small enough to be reviewed properly, traces back to what it implements, and leaves no stale branches behind.

**Why.** Review quality drops sharply past about 200 to 400 changed lines per review (SmartBear's study at Cisco), and AI agents produce code faster than people can review it. A gate nobody reads is the failure SpecGait exists to prevent. Sprint 001 of SpecGait itself showed both sides: one pull request per story kept each review focused, while merged branches piled up (14 before automatic deletion was turned on) until the owner could not tell which work was active.

**Success looks like.** A team sets its grouping once, plans a sprint's increments in one command, and every pull request in the next sprint is within its review-size budget or shows why it is not; the branch list shows only open work.

**Builds on.** EP-001: an increment (INC) already exists as an artifact type and links to what it delivers with `implements`. A pull request is one increment, so grouping means choosing an increment's `implements` links. EP-002 will later show an increment's scope to reviewers; this epic does not depend on it.

## Problem Context Graph (Step 1.1)

```mermaid
erDiagram
  TEAM_SETTINGS ||--|| GROUPING_DEFAULT : "sets"
  TEAM_SETTINGS ||--|| REVIEW_SIZE_BUDGET : "sets"
  SPRINT_SCOPE ||--o{ INCREMENT : "is delivered by"
  INCREMENT }o--o{ WORK_ITEM : "implements (epic, story, assertion or issue)"
  INCREMENT ||--o| PULL_REQUEST : "is reviewed as"
  INCREMENT }o--o{ INCREMENT : "depends on (build order)"
  PULL_REQUEST ||--|| BRANCH : "comes from"
  PULL_REQUEST ||--|| CHANGE_SIZE : "has"
  CHANGE_SIZE }o--|| REVIEW_SIZE_BUDGET : "checked against"
  INCREMENT }o--o| STACK : "is a part of"
  ISSUE }o--|| ARTIFACT : "affects"
  BRANCH }o--o| MERGE : "is merged by"
```

- **Grouping default:** what one increment holds unless a person chooses otherwise: one story (the default), one epic, one assertion, or a custom list.
- **Work item:** anything an increment can implement: an epic, a story, an assertion, or an issue, a new artifact type for a bug, gap or requested change to an existing artifact (OQ-017).
- **Stack:** an ordered set of increments that together deliver one story, part 1 of N onwards; the story is delivered when the last part merges (OQ-020).
- **Review-size budget:** the most changed lines one pull request should have, counting only lines a reviewer has to read (OQ-019).
- **Build order:** an increment that needs another's code is built and merged after it (as ST-001-007 went before ST-001-003 in Sprint 001).
- **Git only:** the MVP works with git alone, wherever the repository is hosted (OQ-018). Host settings, such as automatic branch deletion and protection rules, come with host support later.

Terms to add to the glossary (FND-002 version 3) once this spec is approved: grouping default, review-size budget, work item, build order, stack, issue, merged branch.

## Stories (Step 1.2)

| ID | Story | Constraint it targets |
| --- | --- | --- |
| ST-003-001 | Clean up branches after merge | The branch list shows only open work |
| ST-003-002 | Set the team's grouping default | One pull request per story unless the team chooses otherwise |
| ST-003-003 | Group chosen items into one increment | A person can choose exactly what one pull request holds |
| ST-003-004 | Plan a sprint's increments | Every item in scope lands in exactly one increment, in a buildable order |
| ST-003-005 | Keep each pull request within its review-size budget | No review is too large to read properly |
| ST-003-006 | Describe a pull request from its increment | Every pull request traces to what it implements and what it proves |
| ST-003-007 | Record an issue against an artifact | Every change to an approved artifact has a recorded reason |

## Scope boundaries (Step 1.5)

Non-functional requirements are NFR-013 to NFR-015 in this folder. Open questions are OQ-016 to OQ-021. IDEA-006 (configurable increments with a review-size budget) is the approach to assess in Phase 2.

Out of scope:

- Creating, merging or closing pull requests on a person's behalf. SpecGait prepares the increment and the description; people and their usual tools open and merge.
- Estimating effort or story points.
- Rewriting history, squashing or rebasing branches.
- Anything that needs a git host's own API: checking automatic branch deletion and protection rules, pull request links, and mapping stacks onto a host's stacked pull requests (OQ-018, a later epic).
- The review interface for increments (EP-002).

## Initial risk register (Step 1.5)

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-7 | Deleting a branch loses work nobody merged | Never offer a branch with any commit not on the default branch (BA-003-001-004); the branch's author or a developer confirms every deletion (BA-003-001-003) |
| R-8 | Teams split tightly coupled changes just to pass the size budget, making each review harder | The budget only warns (OQ-016); a split is suggested along story lines or as a stack; a recorded reason is shown to the reviewer |
| R-9 | Without a host, closed-but-unmerged branches and pull request links are invisible to the MVP | Branches with unmerged commits are always kept and listed with their count (BA-003-001-004); host support is a later epic (OQ-018) |
| R-10 | Generated files hide inside the size count, or real code hides inside "generated" | Exclusions are listed in team settings and shown in every size report (BA-003-005-002) |

## Definition of Done (Step 1.6)

Instantiated from the Feature template in FND-005.

- [ ] Every assertion in this epic is approved (Step 1.6)
- [ ] OQ-016 to OQ-021 are answered
- [ ] The seed evals are expanded into the sprint's locked suite (Step 5.3)
- [ ] Every assertion has a passing test or eval at its threshold
- [ ] Every increment has a review and a human approval (Step 6.7)
- [ ] The readiness report for EP-003 shows no stale artifacts and no gaps (Step 7.4)
- [ ] SpecGait's own next sprint is planned with `specgait increment plan`, and its branch list holds only open work at the end
- [ ] Cost is within the epic budget in FND-004
