---
id: ST-004
type: story
title: Approve versions through gates
version: 1
status: approved
owner: rajeshjaluka
former_ids: [ST-001-004]
derives_from: [EP-001]
governed_by: [FND-002]
---

# ST-004 Approve versions through gates

As an approval group, I want a version to become approved only when our quorum is met, so that gates mean something.

**Constraint it targets:** group and quorum rules.

**Graph entities it touches:** Gate, Approval group, Quorum policy, Approval, Feedback, User.

Its assertions are BA-016 to BA-025, in `assertions/`.
