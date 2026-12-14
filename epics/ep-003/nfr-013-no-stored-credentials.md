---
id: NFR-013
type: nfr
title: No stored credentials
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
---

# NFR-013 No stored credentials

**Requirement.** SpecGait stores no host token, key or password, now or when host support is added.

**Measure.** No token, key or password appears in any artifact, history line, log or command output; a test run with a fake token in the environment finds it nowhere on disk or in output (FND-004).
