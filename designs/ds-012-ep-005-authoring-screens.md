---
id: DS-012
type: design
title: EP-005 authoring screens
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005, ST-032, ST-033, ST-034, ST-035, ST-036, ST-037, ST-038]
governed_by: [FND-001, FND-002, NFR-019]
---

# DS-012 EP-005 authoring screens (Phase 3 draft)

**Draft prototype.** Made early at the owner's request (Dec 22, 2026) so the stories can be read against a screen. It is reviewed at the Phase 3 gate, after EP-005's Phase 1 and Phase 2 gates.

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
2. A Sprint kickoff page for the Scrum Master: scope, AI model, and who each step invites, step by step (OQ-032).
3. AI edits are highlighted with Keep and Undo (BA-155, OQ-034).
4. The draft counts its template sections filled (BA-153).
5. "The AI reads" chips show the context sent to the model (ST-035).
6. Quick asks, including "Give me 3 options"; options not picked can go to the backlog as ideas (ST-036).
7. A token budget meter for the step (BA-165).
8. Submit shows the ST-029 choices for dependents, then the item joins the review queues (BA-157).

Added after the owner's review of the mockup (Dec 22, 2026):

9. A team icon beside the owner, with the number of collaborators; hovering or selecting it lists each one, including the AI model (BA-171). A tweak shows the list as a section at the bottom instead.
10. Draft, History and Contributions tabs: the history of every change, and what each collaborator wrote, asked the AI or commented (BA-172, BA-173).

Tweaks on the canvas: the chat on the right or left of the draft, AI edits highlighted or applied silently, and collaborators as a team icon or a section at the bottom.

## Not yet designed

- Team settings for models and workflow steps (ST-030, ST-031).
- The options board for ST-036 beyond the chat reply.
- Hand-over between editors (BA-170).
