---
id: BA-003-005-001
type: assertion
title: Count the lines a reviewer reads
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-003-005]
governed_by: [FND-002]
---

# BA-003-005-001 Count the lines a reviewer reads

Given a pull request, when its size is checked, then the count is added plus removed lines, excluding the team's excluded paths (for example generated files, fixtures and lock files), and the report lists what was excluded.
