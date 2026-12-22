---
id: BA-111
type: assertion
title: Count the lines a reviewer reads
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-003-005-001]
derives_from: [ST-023]
governed_by: [FND-002]
---

# BA-111 Count the lines a reviewer reads

Given a pull request, when its size is checked, then the count is added plus removed lines, excluding the team's excluded paths (for example generated files, fixtures and lock files), and the report lists what was excluded.
