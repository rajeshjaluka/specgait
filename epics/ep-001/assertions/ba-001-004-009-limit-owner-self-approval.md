---
id: BA-001-004-009
type: assertion
title: Limit owner self-approval
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-001-004]
governed_by: [FND-002]
---

# BA-001-004-009 Limit owner self-approval

Given a proposed version and an approval group with more than one member, when the version's owner approves it, then the approval is recorded but does not count toward the quorum. In a group of one member, the owner's approval counts (OQ-004).
