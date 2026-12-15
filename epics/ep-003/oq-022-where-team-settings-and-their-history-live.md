---
id: OQ-022
type: open-question
title: Where team settings and their history live
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003, DS-008]
affects: [BA-003-002-002, BA-003-002-003, BA-003-002-004]
---

# OQ-022 Where team settings and their history live

**Question.** BA-003-002-004 says a settings change is "a new version of the workflow definition with its own history". Today the workflow definition is one YAML file, `workflow/software-engineering.yaml`, outside SpecGait's artifact folders. How should it be stored?

**Options.**

1. **A versioned SpecGait artifact (recommended).** The workflow definition becomes an artifact folder like every other: immutable `v1.yaml`, `v2.yaml`, and a hash-chained `history.jsonl`. A settings change is `edit`, `save`, `submit`, approved at the FND-003 gate. Meets the assertion literally; `check` detects edits made outside the tool. Costs a one-time move of the file and a loader change.
2. **Keep the single file; git history is its history.** No move. The gate is the pull request approval. Simpler, but a direct edit is not detected by `check`, and the assertion would need a version 2 ("recorded in git history").

**Decision.** Option 1.

**Effect on the spec (added by the Coding Agent).** The workflow definition moves from `workflow/software-engineering.yaml` to an artifact folder with immutable `vN.yaml` files and a hash-chained `history.jsonl`, changed with `edit`, `save` and `submit` and approved at the FND-003 gate. BA-003-002-004 holds as written. DS-008 section 1 points to the new location, and the loader reads the latest approved version. An ADR records the move (Phase 4); the schema changes go into DS-005 version 4.
