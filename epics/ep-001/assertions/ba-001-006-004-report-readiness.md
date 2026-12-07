---
id: BA-001-006-004
type: assertion
title: Report readiness
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-001-006]
governed_by: [FND-002]
---

# BA-001-006-004 Report readiness

Given a scope, when a user requests a readiness report, then it lists stale artifacts, artifacts that are not yet approved, and assertions with no verifying test or eval, and says ready only when all three lists are empty. Parked artifacts are listed separately and do not count as not yet approved.
