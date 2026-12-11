---
id: BA-002-008-001
type: assertion
title: Require sign-in
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-002-008]
governed_by: [FND-002]
---

# BA-002-008-001 Require sign-in

Given a request without a signed-in user, when it reaches the interface or its API, then it is refused, except for the sign-in page. Users sign in with an account in the application's own user store (OQ-009).
