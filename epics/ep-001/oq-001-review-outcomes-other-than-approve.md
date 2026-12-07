---
id: OQ-001
type: open-question
title: Review outcomes other than approve
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-001]
affects: [BA-001-003-002, BA-001-003-005, BA-001-004-008, BA-001-004-010, BA-001-006-004]
---

# OQ-001 Review outcomes other than approve

**Question.** What can a reviewer do instead of approving, and what happens to the version?

**Proposed answer (replaced).** A rejection, which returns the version to draft once rejections reach the quorum number.

**Decision.** Decided by the owner on Dec 7, 2026. There is no reject outcome, because no idea should be rejected or lost. A reviewer has two other outcomes:

- **Return with feedback.** The version needs rework. Feedback is required. When returns reach the quorum number, the version goes back to draft, and the owner reworks it and resubmits.
- **Park for future consideration.** When park choices reach the quorum number, the version becomes parked. It is kept, never deleted, does not become stale and does not block readiness. The owner can reactivate it to draft later.

This adds a sixth status, parked (FND-002 version 2).
