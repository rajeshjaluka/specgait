---
id: ST-004-001
type: story
title: Number each artifact type on its own
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
governed_by: [FND-001]
---

# ST-004-001 Number each artifact type on its own

As a team member, I want every artifact type numbered on its own, without its parent's number, so that an ID never changes when the artifact's relationships change.

**Constraint it targets:** IDs never change and never claim a parent.

**Graph entities it touches:** Artifact, Artifact type, Link.

**Why.** Today stories and assertions carry their parent in the ID (`ST-001-002`, `BA-001-002-003`), while every other type is numbered on its own (`DS-005`, `ADR-008`). An assertion that serves two stories cannot honestly be numbered within one of them, and a moved story would carry the wrong epic in its ID. One scheme for every type is also more consistent. The tree view (IDEA-016) shows the relationships the nested IDs used to hint at.

**Changes on approval.** FND-001's ID format rule and `docs/workflow.md` change when the build of this story is merged, not before, so the rules always match the code.

Assertions are in `assertions/` with IDs starting `BA-004-001-`.
