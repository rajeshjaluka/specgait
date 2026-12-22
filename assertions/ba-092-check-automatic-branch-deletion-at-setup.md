---
id: BA-092
type: assertion
title: Check automatic branch deletion at setup
version: 1
status: parked
owner: rajeshjaluka
former_ids: [BA-003-001-001]
derives_from: [ST-019]
governed_by: [FND-002]
---

# BA-092 Check automatic branch deletion at setup

Given a repository on a supported git host (OQ-018), when a person runs `specgait init`, then SpecGait reports whether the host deletes head branches when a pull request is merged and, if it does not, offers to turn it on; nothing changes without the person's yes.

**Parked.** Needs a git host's settings, which the MVP does not read (OQ-018). Reactivate with host support in a later epic.
