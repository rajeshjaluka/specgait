---
id: NFR-013
type: nfr
title: No stored host tokens
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
---

# NFR-013 No stored host tokens

**Requirement.** SpecGait reads host settings with the person's existing sign-in and stores no token.

**Measure.** No token, key or password appears in any artifact, history line, log or command output; a test run with a fake token finds it nowhere on disk or in output (FND-004).
