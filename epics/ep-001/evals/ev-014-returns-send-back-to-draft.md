---
id: EV-014
type: eval
kind: test
title: A review round closes when every role reaches its quorum
version: 2
status: proposed
owner: rajeshjaluka
verifies: [BA-001-004-008, BA-001-003-002]
---

# EV-014 A review round closes when every role reaches its quorum

**Action.**

1. Group of 3 business users, quorum 2: one member returns the version with feedback, then a second member tries to return it with no feedback, then returns it with feedback.
2. Group with business users (quorum 1) and developers (quorum 1): the business user approves; then the developer returns the version with feedback.
3. Same group as 2, on a new version: the developer returns it with feedback; then the business user approves.

**Expected result.**

1. Proposed after the first return; the return without feedback is refused; draft after the second return, with both feedback entries stored against the version.
2. Proposed after the business user's approval (the developer role has not reached its quorum); draft after the developer's return, with the developer's feedback for the owner.
3. Proposed after the developer's return (the business-user role has not responded); draft after the business user's approval, because the round closed with a return.

**Threshold.** Pass only if every expected result holds.

*Version 2 (EP-002 Phase 2, owner's decision Dec 16, 2026): cases 2 and 3 check that a round waits for every role's quorum of responses before the version goes back to draft (BA-001-004-008 version 2).*
