---
id: BA-009
type: assertion
title: Require a parent before approval
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-001-002-005]
derives_from: [ST-002]
governed_by: [FND-002]
---

# BA-009 Require a parent before approval

Given an artifact whose type is not declared a root type by the workflow definition and that has no derives-from link, when approval is requested, then the request is rejected with the reason "no parent link".
