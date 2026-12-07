---
id: EP-001
type: epic
title: Minimal artifact graph
version: 1
status: approved
owner: rajeshjaluka
governed_by: [FND-001, FND-002]
---

# EP-001 Minimal artifact graph

**Epic statement.** As a team running AI-assisted workflows, in software or any other domain, we need a minimal artifact graph that stores versioned artifacts, links them with typed links, enforces statuses and gated approvals, and shows what became stale after a change, so that every phase of the workflow can run on real work with full traceability.

**Success looks like.** The team runs one full sprint of its own work through the graph and can answer, for any Behavioral Assertion, what verifies it, what implements it and what is stale.

## Problem Context Graph (Step 1.1)

```mermaid
erDiagram
  WORKFLOW_DEFINITION ||--o{ ARTIFACT_TYPE : declares
  WORKFLOW_DEFINITION ||--o{ LINK_TYPE : declares
  ARTIFACT_TYPE ||--o{ ARTIFACT : "is type of"
  ARTIFACT ||--|{ VERSION : has
  VERSION }o--|| STATUS : "is in"
  LINK }o--|| ARTIFACT : source
  LINK }o--|| ARTIFACT : target
  LINK }o--|| LINK_TYPE : "is of"
  GATE ||--|| APPROVAL_GROUP : "is approved by"
  APPROVAL_GROUP ||--|| QUORUM_POLICY : uses
  APPROVAL_GROUP ||--|{ USER : "has members"
  APPROVAL }o--|| VERSION : approves
  APPROVAL }o--|| USER : "given by"
  FEEDBACK }o--|| VERSION : "attached to"
  ACTOR ||--o{ EVENT : performs
  EVENT }o--|| VERSION : affects
  STALENESS_RECORD }o--|| VERSION : marks
  STALENESS_RECORD }o--|| VERSION : "caused by"
```

An artifact keeps its identity across versions, while each version is immutable. Status and approvals belong to a version, not to the artifact. An actor is a user or an agent; only users can be group members. Every change by an actor is recorded as an event, and a gate's approval group and quorum decide when a version becomes approved.

## Stories (Step 1.2)

| ID | Story | Constraint it targets |
| --- | --- | --- |
| ST-001-001 | Create and version artifacts | Identity and immutability |
| ST-001-002 | Link artifacts with typed links | Valid relationships |
| ST-001-003 | Manage the status lifecycle | Allowed transitions |
| ST-001-004 | Approve versions through gates | Group and quorum rules |
| ST-001-005 | Mark downstream artifacts stale | Change impact |
| ST-001-006 | Trace and report coverage | Traceability and readiness |
| ST-001-007 | Keep an append-only history | Integrity of the record |

## Scope boundaries (Step 1.5)

Non-functional requirements are NFR-001 to NFR-006 in this folder.

Out of scope:

- A graphical interface or graph visualization
- The agent run ledger, budget enforcement and autonomy enforcement, which become later epics
- Notifications and integrations, including import from existing trackers
- Regulated-domain features such as validation records and retention rules
- Multiple organizations and permissions beyond approval-group membership
- Search and reporting beyond the traces and reports in ST-001-006

Later epics, now that the core is domain-neutral: workflow definition (steps, input and output slots, types), connector contract, review and feedback capture, and runs and data flow. They wait on two open decisions in `docs/workflow.md`: executor or system of record, and a second, non-software workflow to test the abstraction.

## Initial risk register (Step 1.5)

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-1 | Plain files in git may not meet NFR-003 and NFR-004 at 10,000 artifacts | A Phase 2 spike measures the file baseline against a database option |
| R-2 | The domain-neutral core leaks software-specific rules | Express one non-software workflow in the same definition before Phase 4 |
| R-3 | With one person in every role, separation of duties is weak | A Reviewer Agent in a separate session reviews every increment (FND-001) |

## Definition of Done (Step 1.6)

Instantiated from the Feature template in FND-005.

- [ ] Every assertion in this epic is approved (Step 1.6)
- [ ] OQ-001 to OQ-007 are answered
- [ ] The seed evals are expanded into the sprint's locked suite (Step 5.3)
- [ ] Every assertion has a passing test or eval at its threshold
- [ ] Every increment has a Reviewer Agent report and a human approval (Step 6.7)
- [ ] The readiness report for EP-001 shows no stale artifacts and no gaps (Step 7.4)
- [ ] One full sprint of the team's own work has run through the graph
- [ ] Cost is within the epic budget in FND-004

Once the spec baseline is approved, Phase 2 starts with ideas for how to build the graph, including whether to keep artifacts as files in git or move to a database. The file-based format is the baseline any other idea has to beat.
