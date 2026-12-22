---
id: BA-023
type: assertion
title: Return with feedback
version: 2
status: approved
owner: rajeshjaluka
former_ids: [BA-001-004-008]
derives_from: [ST-004]
governed_by: [FND-002]
---

# BA-023 Return with feedback

Given a proposed version, when a group member returns it with feedback, then the outcome and the feedback (text or an attached document) are stored against that version and visible, and a return without feedback is refused. Each submission opens a review round. The round closes when every role in the gate's group has reached its own quorum of responses (approvals and returns together). If any response in the round is a return, the version goes back to draft with all of the round's feedback, so the owner can incorporate it, save a new version and resubmit it; otherwise the version is approved. Nothing is deleted (OQ-001).

*Version 2 (EP-002 Phase 2, owner's decision Dec 16, 2026): a round no longer ends at the first returns that reach the quorum. Every role reviews the same version and the owner reworks once, with everyone's feedback. Quorum is counted per role.*
