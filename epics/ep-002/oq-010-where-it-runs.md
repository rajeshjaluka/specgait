---
id: OQ-010
type: open-question
title: Where it runs
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-002]
affects: [NFR-008, BA-002-008-001]
---

# OQ-010 Where it runs

**Question.** Does each person run the interface on their own machine, or does the team share one?

**Proposed answer.** One shared server the team runs against a clone of the repository, so business users need no git tools. The same server can run locally for a team of one.

**Decision.** One shared server with shared git repository with option for power users like developers to run it locally. Business users shouldn't have to know git or use it. 

**Effect on the spec (added by the Coding Agent).** Added NFR-012 (shared server against a shared repository, with a local mode).
