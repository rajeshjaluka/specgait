---
id: ST-002-011
type: story
title: Define the team's phases and lifecycles
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002]
governed_by: [FND-002]
---

# ST-002-011 Define the team's phases and lifecycles

As a tech lead, I want to define my team's workflow phases and each artifact type's lifecycle steps, with our own number and names, so that SpecGait shows our process and not a fixed one.

**Graph entities it touches:** Workflow definition, Phase, Artifact type, Lifecycle step.

What exists today: each team already has its own workflow definition (WF-001 here; `workflow/examples/policy-documents.yaml` is a non-software one), which sets its artifact types and gates. A gate names its phase only as a label, though. There is no ordered list of phases with names, and every type has the same six statuses (draft, proposed, approved, stale, superseded, parked) built into SpecGait.

Lifecycle steps are the team's names for the stages an artifact goes through, for example "Drafted", "Submitted", "Developer gate" and "Approved". Each step maps to one of SpecGait's six states, so approval, staleness and parking work the same for every team.

Assertions are in `assertions/` with IDs starting `BA-002-011-`.
