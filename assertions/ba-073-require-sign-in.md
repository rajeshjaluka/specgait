---
id: BA-073
type: assertion
title: Require sign-in
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-002-008-001]
derives_from: [ST-015]
governed_by: [FND-002]
---

# BA-073 Require sign-in

Given a request without a signed-in user, when it reaches the interface or its API, then it is refused, except for the sign-in page. Users sign in with an account in the application's own user store (OQ-009).
