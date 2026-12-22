---
id: ST-018
type: story
title: Run sprints through the team's phase gates
version: 1
status: proposed
owner: rajeshjaluka
former_ids: [ST-002-011]
derives_from: [EP-002]
governed_by: [FND-002]
---

# ST-018 Run sprints through the team's phase gates

As a team, we want to define our own workflow phases as an ordered series of gates, and have SpecGait track which phase each sprint is in, so that several sprints can run in parallel at different phases.

**Graph entities it touches:** Workflow definition, Phase, Gate, Sprint scope, Artifact lifecycle.

- **Phases are a workflow of ordered gates.** Each team's workflow definition lists its phases in order, each with a name and the gate that closes it. The number and names are the team's choice; this repository uses the nine phases in `docs/workflow.md`.
- **Each sprint has a current phase.** SpecGait records it and moves the sprint through the gates in order (the rule in `docs/workflow.md`, Sprints move through the phases together). Sprints are independent, so Sprint 1 can be in Verification while Sprint 2 is in Experience design and Sprint 3 in Intent and spec.
- **The artifact lifecycle is built in, not configurable:** draft, submitted, rework (when returned), approved and parked (moved out of the sprint into the backlog).

Today a gate names its phase only as a label: the definition has no ordered list of phases, and sprints have no current phase.

Its assertions are BA-087 to BA-091, in `assertions/`.
