---
id: BA-074
type: assertion
title: Map identity to memberships
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-002-008-002]
derives_from: [ST-015]
governed_by: [FND-002]
---

# BA-074 Map identity to memberships

Given a signed-in user, when they use the interface, then their group memberships and roles come from the approval groups in FND-003, matched by the username of their account. What they can see, create and edit comes from their roles (ST-016). A user with no role sees nothing.
