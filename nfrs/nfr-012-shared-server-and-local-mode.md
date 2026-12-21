---
id: NFR-012
type: nfr
title: Shared server and local mode
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-002]
---

# NFR-012 Shared server and local mode

**Requirement.** The team shares one server; developers may also run it locally (OQ-010).

**Measure.** One shared server works against a shared git repository and commits and pushes every record itself, so business users never use git. The same build runs on a developer's machine against their own clone. Both pass the same eval suite.
