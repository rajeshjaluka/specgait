---
id: OQ-015
type: open-question
title: Restricted artifacts in traces
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-002]
affects: [BA-002-009-003]
---

# OQ-015 Restricted artifacts in traces

**Question.** How does a trace, impact preview or coverage report show an artifact the user may not see?

**Proposed answer.** As its ID, type and the word restricted, so counts and gaps stay correct without showing content.

**Decision.** Coverage report is for the overall project and should include all artifacts. The restrictions are for access control of individual user roles and should not impact the coverage report.

**Effect on the spec (added by the Coding Agent).** Coverage and readiness reports now list all artifacts for every role (BA-002-009-006); traces and impact previews keep the restricted placeholder (BA-002-009-003); EV-031 updated.
