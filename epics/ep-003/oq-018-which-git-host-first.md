---
id: OQ-018
type: open-question
title: Which git host first
version: 1
status: approved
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

**Effect on the spec (added by the Coding Agent).** The MVP works from git alone with any host (NFR-015). The branch report finds branches already merged into the default branch (BA-003-001-003, BA-003-001-004). Checking a host's automatic-deletion setting and protection rules (BA-003-001-001, BA-003-001-002, EV-036) is parked until host support is added. Pull request links and stacked pull requests on a host come with that support.
