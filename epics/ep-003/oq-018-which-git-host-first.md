---
id: OQ-018
type: open-question
title: Which git host first
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
affects: [BA-003-001-001, BA-003-001-002, BA-003-001-003]
---

# OQ-018 Which git host first

**Question.** Which git host does SpecGait support first for host settings and pull request links?

**Options.**

1. **GitHub first (proposed).** Matches SpecGait's own repository and most teams; others follow in a later epic.
2. **GitHub and GitLab.** Wider reach from the start, about twice the host work and tests.
3. **Plain git only.** No host API at all; branch cleanup works from git alone, but no settings check and no pull request links.

**Decision.** Customers using SpecGait product can use any provider for their code repository. First MVP should assume Git and later add support for other providers.
