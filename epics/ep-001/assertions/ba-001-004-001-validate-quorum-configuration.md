---
id: BA-001-004-001
type: assertion
title: Validate quorum configuration
version: 1
status: approved
owner: rajeshjaluka
derives_from: [ST-001-004]
governed_by: [FND-002]
---

# BA-001-004-001 Validate quorum configuration

Given an approval group, when a configuration is saved with a quorum number that is zero, negative or larger than the group size, or a percentage outside 1 to 100, then it is rejected.
