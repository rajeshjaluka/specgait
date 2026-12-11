---
id: OQ-008
type: open-question
title: How outcomes reach git
version: 2
status: approved
owner: rajeshjaluka
derives_from: [EP-002]
affects: [BA-002-003-001, BA-002-003-002, BA-002-003-003]
---

# OQ-008 How outcomes reach git

**Question.** How does an outcome recorded in the interface get into the repository?

**Proposed answer.** The server writes the approval or feedback file, and any status change, as a commit on the branch under review, so the outcome lands in the same pull request. Merging stays in GitHub.

**Decision.** The feedback must be an integral part of the original artifact on which the feedback is being provided. For example, the feedback on use case must be part of the use case itself. Further, the feedback should be incorporated into the artifact. The feedback should also be recorded as note for traceability. Similarly, the approval must be recorded in the artifact rather than as a separate file. This way, all the history of actions are visible in the artifact itself.

**Effect on the spec (added by the Coding Agent).** Approvals, returns and parks are appended to a review log at the end of the artifact's own file (BA-002-003-001 to BA-002-003-003). The log is append-only and outside the content hash (BA-002-003-007), which needs EP-001's BA-001-001-004 to say so (version 2). Feedback is incorporated into the next version and the note stays in the log (BA-002-005-001). Whether SpecGait's own repository switches from `approvals/` files now is a separate decision.

**Effect of DS-001 (Dec 11, 2026).** The owner chose to make each artifact a folder with one immutable file per version and a separate append-only history file. Outcomes and feedback now go to that history file, which is still inside the artifact.
