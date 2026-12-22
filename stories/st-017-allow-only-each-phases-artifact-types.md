---
id: ST-017
type: story
title: Allow only each phase's artifact types
version: 1
status: proposed
owner: rajeshjaluka
former_ids: [ST-002-010]
derives_from: [EP-002]
governed_by: [FND-002]
---

# ST-017 Allow only each phase's artifact types

As a team member, I want each workflow phase to hold only the artifact types that belong to it, so that a sprint's phase always means the same thing. For example, a requirements phase never holds a design, and an architecture phase never holds an epic or story.

**Graph entities it touches:** Artifact type, Phase, Sprint scope, Workflow definition.

Today each type in WF-001 names the phase of its gate, but nothing stops an artifact being created in another phase.

**Proposed types per phase, for the owner's review** (from how this repository uses them):

| Phase | Types |
| --- | --- |
| 0 Foundations | foundation, workflow |
| 1 Intent and spec | epic, story, assertion, nfr, open-question |
| 2 Feasibility | idea, spike, sprint-scope |
| 3 Experience design | design |
| 4 Architecture | adr, design (contracts, threat model, schemas) |
| 5 Test and eval design | eval, design (test baseline) |
| 6 Build | increment |
| 7 Verification | none yet |
| 8 Release and operate | release, signal |
| Any phase | issue, and the approval and run records |

Design appears in phases 3, 4 and 5 because this repository already writes designs in each of them (for example DS-005 schemas in Phase 4 and DS-010 test baseline in Phase 5). Phase 4 chooses how the definition says this: one type allowed in several phases, or separate design types.

Its assertions are BA-083 to BA-086, in `assertions/`.
