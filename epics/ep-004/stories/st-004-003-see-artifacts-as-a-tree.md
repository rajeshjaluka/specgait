---
id: ST-004-003
type: story
title: See artifacts as a tree
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
governed_by: [FND-001]
---

# ST-004-003 See artifacts as a tree

As a team member, I want to see how artifacts relate as a tree, epic to stories to assertions with their designs, ADRs, evals and increments, so that I can find my way around without nested IDs or folders.

**Constraint it targets:** relationships are visible without nested IDs or folders.

**Graph entities it touches:** Artifact, Link, Sprint.

**Why.** With flat IDs (ST-004-001) and type folders (OQ-028), the links are the only record of where an artifact belongs. The owner chose to build the tree in the same sprint (IDEA-016).

Assertions are in `assertions/` with IDs starting `BA-004-003-`.
