---
id: EV-026
type: eval
kind: test
title: Sign-in and non-members
version: 1
status: approved
owner: rajeshjaluka
verifies: [BA-073, BA-074]
---

# EV-026 Sign-in and non-members

**Action.** An unauthenticated request asks for a queue; then a signed-in user with no role opens an artifact.

**Expected result.** Both are refused: the first needs sign-in, the second has no permission to see the artifact.

**Threshold.** Pass only if every expected result holds.
