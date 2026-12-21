---
id: BA-035
type: assertion
title: Report coverage
version: 1
status: approved
owner: rajeshjaluka
former_ids: [BA-001-006-003]
derives_from: [ST-006]
governed_by: [FND-002]
---

# BA-035 Report coverage

Given a scope that is a set of epics, when a user requests a coverage report, then it lists for each Behavioral Assertion in scope the tests or evals that verify it and the increments that implement it, and marks any assertion with no verifying test or eval as a gap and any assertion with no implementing increment as not implemented.
