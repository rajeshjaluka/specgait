---
id: NFR-015
type: nfr
title: Works without the host
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-003]
---

# NFR-015 Works without the host

**Requirement.** Grouping, planning and descriptions work with git alone.

**Measure.** With no network access, `specgait increment plan`, `increment new` and `increment describe` succeed; only the host checks in ST-003-001 report that the host is unreachable.
