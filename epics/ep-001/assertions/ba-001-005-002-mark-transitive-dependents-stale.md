---
id: BA-001-005-002
type: assertion
title: Mark transitive dependents stale
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-001-005]
governed_by: [FND-002]
---

# BA-001-005-002 Mark transitive dependents stale

Given a chain where B depends on A and C depends on B, each through a link that carries staleness, when a new version of A becomes approved, then B and C are both marked stale and the record shows the path from A to B to C.
