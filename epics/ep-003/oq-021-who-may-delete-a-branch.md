---
id: OQ-021
type: open-question
title: Who may delete a branch
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
affects: [BA-003-001-003]
---

# OQ-021 Who may delete a branch

**Question.** Who may confirm deleting a merged branch from the branch report?

**Options.**

1. **The branch's author or a developer-group member (proposed).** Covers the usual cases without waiting for one person.
2. **Only the branch's author.** Safest for in-progress work, but leaves branches behind when authors leave.
3. **Any member of any approval group.** Fastest cleanup, widest permission.

**Decision.** The branch's author or a developer-group member.

**Effect on the spec (added by the Coding Agent).** BA-003-001-003 and EV-034 name who may confirm a deletion.
