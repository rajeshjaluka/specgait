---
id: ADR-005
type: adr
title: The workflow definition is a versioned SpecGait artifact
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [OQ-022, DS-008]
governed_by: [FND-001, FND-003]
drivers: [BA-003-002-002, BA-003-002-003, BA-003-002-004, NFR-002]
decision: move the workflow definition into an artifact folder of immutable vN.yaml files and a hash-chained history.jsonl, changed with edit, save and submit and approved at the FND-003 gate
alternatives: [keep the single YAML file with git history as its history]
reversibility: medium
---

# ADR-005 The workflow definition is a versioned SpecGait artifact

## Context

EP-003 adds team settings (grouping default, review-size budget, excluded paths) to the workflow definition. BA-003-002-004 requires each change to be a new version with its own history, approved at the FND-003 gate. Today the definition is one file, `workflow/software-engineering.yaml`, that SpecGait reads but does not version. The owner chose option 1 of OQ-022.

## Decision

- A new artifact type `workflow` (prefix WF, numbered globally) with folder `workflow/wf-NNN/`, holding `v1.yaml`, `v2.yaml`, ... and `history.jsonl`, like every other artifact (DS-002 §1). Version files are YAML, not Markdown, because the content is data; the header fields (`id`, `type`, `title`, `version`, `owner`) sit at the top of the YAML document.
- The repository's workflow becomes WF-001. `openRepo` reads the latest **approved** version; a proposed version has no effect until approved.
- Its gate is FND-003's tech-lead group, the gate that already governs the definition.
- `specgait check` verifies its hashes and history like any artifact, so an edit outside the tool is detected (NFR-002).
- `specgait settings` shows the `settings` block of the version in force.
- The move is done by the increment for ST-003-002. That increment also adds the WF prefix to FND-001 (version 6, tech-lead gate) and keeps `workflow/examples/` as plain example files that tests load directly.

## Alternatives considered

- **Keep the single file; git history is its history.** No move, but a direct edit is not detected by `check`, and BA-003-002-004 would need a version 2. Not chosen (OQ-022).

## Consequences

- One more artifact type; the loader has a bootstrap step (read WF-001 first, then everything else under its rules).
- A repository with no approved WF version cannot load; `specgait init` creates and approves version 1 for a new repository (owner-only, as for any first approval of a one-member group, FND-003 rule 4).

## Reversibility

Medium. Moving back to a single file is mechanical, but the WF history would be lost unless exported.
