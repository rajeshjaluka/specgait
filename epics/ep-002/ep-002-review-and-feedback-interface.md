---
id: EP-002
type: epic
title: Review and feedback interface
version: 3
status: proposed
owner: rajeshjaluka
governed_by: [FND-001, FND-002, FND-003]
---

# EP-002 Review and feedback interface

**Epic statement.** As the stakeholders of AI-assisted work (business users, product managers, developers, tech leads and release owners), we need one shared interface where we see what is waiting for our review at each gate, review each artifact in context, and approve it, return it with feedback or park it, so that work moves to the next gate or goes back to be fixed without anything getting lost in chat, tickets or pull request threads.

**Success looks like.** Every gate decision for one sprint of SpecGait's own work is made in the interface, by people who never open the files, and each decision is recorded in the same files EP-001 defines.

**Builds on.** EP-001 (the artifact graph) and IDEA-002 (a server that keeps the graph in memory and exposes it). This epic adds the user interface and the review workflow; it does not add a second store.

## Problem Context Graph (Step 1.1)

```mermaid
erDiagram
  USER ||--o{ GROUP_MEMBERSHIP : holds
  GROUP_MEMBERSHIP }o--|| APPROVAL_GROUP : "member of, in a role"
  APPROVAL_GROUP ||--o{ GATE : approves
  GATE ||--o{ REVIEW_ITEM : "has waiting"
  REVIEW_ITEM }o--|| VERSION : "is for"
  USER ||--o{ REVIEW_OUTCOME : records
  REVIEW_OUTCOME }o--|| VERSION : "approve, return or park"
  REVIEW_OUTCOME ||--o{ FEEDBACK_ITEM : carries
  FEEDBACK_ITEM }o--o| VERSION : "addressed in"
  VERSION }o--o{ LINK : "parents and children"
  VERSION ||--o| IMPACT_PREVIEW : "would make stale"
```

A review item is a version waiting at a gate for a group member. A review outcome is approve, return with feedback, or park (EP-001 OQ-001). Outcomes and feedback are kept in the history file inside the artifact's own folder, next to its versions, so its whole history travels with it (OQ-008, DS-001). Feedback notes stay open until the owner incorporates them and marks them addressed. Roles decide which artifact types a user can see, create and edit (OQ-013).

## Stories (Step 1.2)

| ID | Story | Constraint it targets |
| --- | --- | --- |
| ST-002-001 | See my review queue | Nothing waits unseen |
| ST-002-002 | Review an artifact in context | Decisions rest on evidence |
| ST-002-003 | Record a review outcome | Every decision is recorded the same way |
| ST-002-004 | See gate progress | Everyone knows what a gate still needs |
| ST-002-005 | Rework and resubmit | Feedback is never lost between versions |
| ST-002-006 | Revisit an earlier gate | Iteration is safe and its impact visible |
| ST-002-007 | Browse and reactivate parked items | No idea is lost, and it can move to where it now belongs |
| ST-002-008 | Sign in with a known identity | Only members decide, and every decision is attributed |
| ST-002-009 | Configure role permissions | Each stakeholder sees the artifacts of their stage |
| ST-002-010 | Allow only each phase's artifact types | A phase holds only the artifacts that belong to it |
| ST-002-011 | Run sprints through the team's phase gates | Sprints run in parallel, each at its own phase |

## Scope boundaries (Step 1.5)

Non-functional requirements are NFR-007 to NFR-012 in this folder.

Out of scope:

- Editing artifact content in the browser. Owners rework in their editor or with an agent, and the interface shows the result.
- Notifications by email, Slack or other channels (a later epic)
- Real-time collaborative editing
- Phone-sized layouts
- Several organizations
- Creating new epics or stories from the interface

## Initial risk register (Step 1.5)

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-4 | Role-based visibility hides context a reviewer needs | Restricted neighbours still show ID and type (BA-002-009-003); gates are checked to stay reviewable (BA-002-009-005) |
| R-5 | Outcomes written by the server collide with pull requests in flight | OQ-008 decides how outcomes reach git; test with two reviewers at once |
| R-6 | The interface grows into a general ticket tool | Keep to the gate review flow; new capabilities need a new epic |

## Definition of Done (Step 1.6)

Instantiated from the Feature template in FND-005.

- [ ] Every assertion in this epic is approved (Step 1.6)
- [ ] OQ-008 to OQ-015 are answered
- [ ] Low-fidelity and high-fidelity designs are approved (Steps 3.1 to 3.5)
- [ ] The seed evals are expanded into the sprint's locked suite (Step 5.3)
- [ ] Every assertion has a passing test or eval at its threshold, including an accessibility check (NFR-007)
- [ ] Every increment has a Reviewer Agent report and a human approval (Step 6.7)
- [ ] The readiness report for EP-002 shows no stale artifacts and no gaps (Step 7.4)
- [ ] One sprint's gate decisions were made in the interface
- [ ] Cost is within the epic budget in FND-004
