---
id: OQ-031
type: open-question
title: When a draft becomes a version
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-005]
affects: [BA-154, BA-174]
---

# OQ-031 When a draft becomes a version

**Question.** Is each AI turn a new version, or does the draft stay one working copy until the person saves?

| Option | Pros | Cons |
| --- | --- | --- |
| A. One working copy, autosaved; a version is made when the person saves or submits | Few versions; history stays readable | Undo across many turns needs the run records |
| B. Every kept AI turn is a version | Every step can be compared and restored | Dozens of versions per artifact; noisy history |
| C. A team setting: A by default, switchable to B | Teams that need every turn as a formal version (audit, regulated work) can have it; everyone else gets A | Two version behaviours to build, test and show in the history tab; under B, dozens of versions per artifact; changing the setting goes through the workflow definition's gate |
| D. A, plus compare and restore any turn from the run records | B's benefit with A's clean history; one behaviour; no setting | Run records must keep each turn's full content or its changes; no formal version per turn for an auditor |

**Proposed answer.** A. Each turn's change is still in its run record (BA-164).

**Decision.** Option C: configurable, with A as the default. The setting lives in the workflow definition, so a change is reviewed at its gate and recorded in its history (OQ-022). A changed setting applies only to drafts started after the change. The setting is specified in BA-174.
