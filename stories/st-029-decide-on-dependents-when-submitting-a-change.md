---
id: ST-029
type: story
title: Decide on dependents when submitting a change
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
governed_by: [FND-001, FND-002]
---

# ST-029 Decide on dependents when submitting a change

As the owner of a change to an approved artifact, I want to decide, before I submit, whether each approved item that depends on it still holds, so that a change never leaves approved work quietly out of date and nothing waits in a "stale" state.

**Constraint it targets:** every approved dependent is still right after an upstream change.

**Graph entities it touches:** Artifact, Version, Link, Approval group, Sprint.

**Why.** Today an approved change marks its dependents stale afterwards (ST-005), and someone has to confirm or change them later. The owner chose to move that decision to submit time, with three choices per dependent: still holds, rework this dependent, or withdraw and change the upstream instead (Dec 21, 2026, "I like the three choices"). The lifecycle then stays draft, submitted, rework, approved and parked.

**Who confirms.** The group that approved the dependent confirms it still holds, through its review queue like an approval (owner's choice, Dec 21, 2026). BA-043 gets a new version so the queue shows confirm requests instead of stale versions.

**When built.** ST-005 and its assertions (BA-026 to BA-032) get new versions, because a dependent no longer becomes stale after approval.

Its assertions are BA-134 to BA-140, in `assertions/`.
