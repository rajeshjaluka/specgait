---
id: BA-016
type: assertion
title: Validate quorum configuration
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-001-004-001]
derives_from: [ST-004]
governed_by: [FND-002]
---

# BA-016 Validate quorum configuration

Given an approval group, when a configuration is saved with a quorum number that is zero, negative or larger than the group size, or a percentage outside 1 to 100, then it is rejected.
