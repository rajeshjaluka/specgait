---
id: BA-003-001-001
type: assertion
title: Check automatic branch deletion at setup
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-003-001]
governed_by: [FND-002]
---

# BA-003-001-001 Check automatic branch deletion at setup

Given a repository on a supported git host (OQ-018), when a person runs `specgait init`, then SpecGait reports whether the host deletes head branches when a pull request is merged and, if it does not, offers to turn it on; nothing changes without the person's yes.
