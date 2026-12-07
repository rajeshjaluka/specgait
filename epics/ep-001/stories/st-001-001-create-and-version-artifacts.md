---
id: ST-001-001
type: story
title: Create and version artifacts
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-001]
governed_by: [FND-002]
---

# ST-001-001 Create and version artifacts

As a team member or agent, I want to create artifacts that keep every version, so that nothing is overwritten.

**Constraint it targets:** identity and immutability.

**Graph entities it touches:** Artifact, Version, Actor, Event.

**Scope.**

- An artifact gets a unique ID that is never reused, and starts at version 1 with status draft.
- Saving changed content creates the next version; earlier versions stay readable and unchanged.
- A request with a missing or undeclared type, title or owner is rejected, naming each invalid field.
- A version read later is identical to what was saved, checked by its content hash.

**Out of scope for this story.** Links (ST-001-002), status transitions (ST-001-003) and approvals (ST-001-004).

Assertions BA-001-001-001 to BA-001-001-004 are written in Step 1.3.
