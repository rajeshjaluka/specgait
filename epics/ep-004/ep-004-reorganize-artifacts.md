---
id: EP-004
type: epic
title: Reorganize artifacts
version: 1
status: proposed
owner: rajeshjaluka
governed_by: [FND-001, FND-002]
---

# EP-004 Reorganize artifacts

**Epic statement.** As a team whose stories, assertions, designs and decisions relate many-to-many, we need to move, unlink and set aside artifacts without losing their identity or their history, so that the graph can follow our understanding as it changes.

**Success looks like.** An assertion, design or ADR can be moved to another parent, unlinked from one of its parents, or set aside for a later sprint, and in every case its ID stays the same, its history shows where it was before, and nothing that remains is left silently without coverage.

**Origin.** The owner's review of the phase and lifecycle stories on Dec 21, 2026: "Move should keep the ID", and every artifact type gets its own numbering, without its parent's number.

## Stories (Step 1.2)

| ID | Story | Constraint it targets |
| --- | --- | --- |
| ST-026 | Number each artifact type on its own | IDs never change and never claim a parent |
| ST-027 | Move an artifact to another parent | Relationships can change without losing identity |
| ST-028 | See artifacts as a tree | Relationships are visible without nested IDs or folders |
| ST-029 | Decide on dependents when submitting a change | Every approved dependent is still right after an upstream change |

Candidate stories, to be written once the owner confirms them (discussed Dec 21, 2026):

- **Unlink:** drop one parent of a many-to-many item and keep the others.
- **Park as close and log an idea:** the item is closed with a reason, and a new idea in the backlog carries its content.
- **Gap check at the phase gate:** a sprint cannot pass its gate while a remaining item points at a closed or moved one.

## Open questions

- OQ-027 How existing IDs move to flat numbering
- OQ-028 Where story and assertion files live
- OQ-029 Who approves a move

## Ideas

- IDEA-016 Tree view of artifact relationships

## Scope boundaries (Step 1.5)

Out of scope: the screens for these actions, which follow the reviewer screens of DS-011.
