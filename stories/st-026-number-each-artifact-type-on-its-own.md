---
id: ST-026
type: story
title: Number each artifact type on its own
version: 1
status: proposed
owner: rajeshjaluka
former_ids: [ST-004-001]
derives_from: [EP-004]
governed_by: [FND-001]
---

# ST-026 Number each artifact type on its own

As a team member, I want every artifact type numbered on its own, without its parent's number, so that an ID never changes when the artifact's relationships change.

**Constraint it targets:** IDs never change and never claim a parent.

**Graph entities it touches:** Artifact, Artifact type, Link.

**Why.** Until Dec 21, 2026, stories and assertions carried their parent in the ID (`ST-001-002`, `BA-001-002-003`), while every other type is numbered on its own (`DS-005`, `ADR-008`). An assertion that serves two stories cannot honestly be numbered within one of them, and a moved story would carry the wrong epic in its ID. One scheme for every type is also more consistent. The tree view (IDEA-016) shows the relationships the nested IDs used to hint at.

**Migration.** The owner chose to renumber existing stories and assertions at once and to give each type its own folder (OQ-027, OQ-028). The engine already numbers a type on its own when the workflow definition says so, so WF-001 version 5 makes the change; nested numbering stays available to other workflow definitions. Former IDs resolving in the engine (BA-125) is still to be built.

Its assertions are BA-123 to BA-125, in `assertions/`.
