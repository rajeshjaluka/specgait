---
id: ST-004-002
type: story
title: Move an artifact to another parent
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
governed_by: [FND-001, FND-002]
---

# ST-004-002 Move an artifact to another parent

As a team member, I want to move an artifact to another parent of the same type, such as an assertion to another story, a design to another story or a story to another epic, so that a right thought in the wrong place is not closed or lost.

**Constraint it targets:** relationships can change without losing identity.

**Graph entities it touches:** Artifact, Link, Event, Sprint.

**Why.** Most "this doesn't belong here" cases are really "this belongs over there". Closing the item and starting again would lose its approvals and history.

Assertions are in `assertions/` with IDs starting `BA-004-002-`.
