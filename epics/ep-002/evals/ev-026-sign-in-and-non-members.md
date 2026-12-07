---
id: EV-026
type: eval
kind: test
title: Sign-in and non-members
version: 1
status: proposed
owner: rajeshjaluka
verifies: [BA-002-008-001, BA-002-008-002]
---

# EV-026 Sign-in and non-members

**Action.** An unauthenticated request asks for a queue; then a signed-in user in no group opens an artifact and tries to approve it.

**Expected result.** The first request is refused; the user can view the artifact but the approval is refused.

**Threshold.** Pass only if every expected result holds.
