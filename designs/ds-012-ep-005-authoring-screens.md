---
id: DS-012
type: design
title: EP-005 authoring screens
version: 2
status: draft
owner: rajeshjaluka
derives_from: [EP-005, ST-031, ST-032, ST-033, ST-034, ST-035, ST-036, ST-037, ST-038]
governed_by: [FND-001, FND-002, NFR-019]
---

# DS-012 EP-005 authoring screens (Phase 3)

**Phase 3 design.** First made early at the owner's request (Dec 22, 2026). Version 2 brings it in line with the answers to OQ-030 to OQ-034 and the Phase 2 verdicts on IDEA-017 to IDEA-020; the owner agreed the five changes on Dec 22, 2026 ("yes, go ahead."). It is reviewed at the Phase 3 gate.

![The authoring screen](ds-012/authoring-screen.png)

The clickable prototype is the "Authoring" artboard on the design canvas "SpecGait screens". The screenshot above shows it with sample data: Sprint 004, EP-005, step 1.2 Story breakdown.

## The owner's design

A guided workflow in three panels:

| Panel | What it shows | Stories |
| --- | --- | --- |
| 1 Workflow tree (left) | The sprint's phases in order, the current phase's steps, and each step's artifacts with their lifecycle state; my work is marked | ST-033 |
| 2 Artifact draft (middle) | The draft, following the step's template; it updates after every chat turn | ST-034 |
| 3 Chat (right) | The person types their thoughts and works with the team's AI model | ST-034, ST-031 |

The team chooses its AI model (a local model or a SaaS model with its key) and its workflow steps. A Scrum Master kicks off a sprint, and SpecGait invites the personas of the first step (ST-030, ST-031, ST-032).

## Suggested additions in the prototype

Each can be dropped at review.

1. A sprint band on top: the phase tracker from DS-011, the current step, and who is invited.
2. A Sprint kickoff page for the Scrum Master: scope, and who each step invites, step by step (OQ-032). The model is not chosen here: the team default applies and people switch in the chat (BA-146 v2; per-sprint limits are IDEA-021).
3. AI changes arrive as suggestions shown beside the section, with Accept and Decline; nothing is applied until the person accepts, and both choices are recorded in history (BA-155, OQ-034, IDEA-018).
4. The draft counts its template sections filled (BA-153).
5. "The AI reads" chips show the context sent to the model (ST-035).
6. Quick asks, including "Give me 3 options"; options not picked can go to the backlog as ideas (ST-036).
7. A token budget meter for the step (BA-165).
8. Submit shows the ST-029 choices for dependents, then the item joins the review queues (BA-157).

Added after the owner's review of the mockup (Dec 22, 2026):

9. A team icon beside the owner, with the number of collaborators; hovering or selecting it lists each one, including the AI model (BA-171). A tweak shows the list as a section at the bottom instead.
10. Draft, History and Contributions tabs: the history of every change, and what each collaborator wrote, asked the AI or commented (BA-172, BA-173).

Version 2, after OQ-030 to OQ-034 and the Phase 2 verdicts:

11. The History tab states the team's draft-versions setting (on save or submit by default) and lets the person compare any AI turn with the draft or restore it; a restore is recorded as a new turn (OQ-031, BA-174).
12. A banner above the draft says who is editing; one editor at a time, with "Hand over" for the editor and "Ask to edit" for others (OQ-033, BA-170).
13. The kickoff page sends everyone in the plan a heads-up of when their step opens; the invite itself arrives when the step opens (OQ-032).
14. Team model settings, shown read-only on the kickoff page and under the chat's model picker, show the default model, the provider, the connector (Anthropic or OpenAI-compatible) and where the key comes from (an environment variable, or none for a local model); the key is read when the AI is called and never saved (OQ-030, IDEA-017).

Tweaks on the canvas: the chat on the right or left of the draft, and collaborators as a team icon or a section at the bottom. The "apply AI edits silently" tweak was removed by OQ-034.

## Not yet designed

- The team settings screen for workflow steps and the draft-versions and co-editing settings (ST-030, OQ-031, OQ-033); model settings are shown on the kickoff page.
- The options board for ST-036 beyond the chat reply.
