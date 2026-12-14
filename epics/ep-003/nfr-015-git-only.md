---
id: NFR-015
type: nfr
title: Git only
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003]
---

# NFR-015 Git only

**Requirement.** The MVP works with any git repository, wherever it is hosted, using git alone (OQ-018).

**Measure.** With no network access beyond the git remote, every EP-003 command succeeds on a repository hosted on GitHub, on GitLab and on a bare git server; no command calls a host's own API.
