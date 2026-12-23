---
id: EP-005
type: epic
title: Author artifacts with AI
version: 1
status: proposed
owner: rajeshjaluka
governed_by: [FND-001, FND-002, FND-003, FND-004]
---

# EP-005 Author artifacts with AI

**Epic statement.** As a team running its own workflow, we need SpecGait to guide each persona through the workflow's steps and let them brainstorm and draft every artifact (epics, stories, assertions, ideas, prototypes, designs and decisions) together with an AI model the team chooses, so that work starts with the right people at the right step and every draft is shaped by the step's template before anyone reviews it.

**Why.** Review (EP-002) only begins once something exists. Today SpecGait's own artifacts are drafted by an agent in a chat outside SpecGait, and the owner checks them in pull requests: the workflow, the step's template and who should be involved live in people's heads. Authoring is where most of the time goes and where the AI helps most.

**Success looks like.** A Scrum Master kicks off a sprint; SpecGait invites the personas of the first step; each of them drafts the step's artifacts in a guided screen with the team's AI model, and submits them to their gate; the next step's personas are invited in turn. Every AI turn is recorded, within the FND-004 budgets.

**Origin.** The owner's direction on Dec 22, 2026: a guided workflow; the team specifies its AI model (a local model, or keys for a SaaS model such as OpenAI or Claude) and its workflow steps; a sprint kickoff invites the relevant personas; and a three-panel screen with the workflow tree, the artifact draft and a chat with the AI, where each interaction updates the draft. Mockup: the Authoring board of the SpecGait screens canvas (DS-012).

**Builds on.** WF-001 already declares phases, gates and types; ST-017 and ST-018 make phases ordered gates per sprint with the types each phase allows; ST-029 decides on dependents at submit; EP-002 reviews what this epic produces; ST-028's tree view gives the left panel.

## Problem Context Graph (Step 1.1)

```mermaid
erDiagram
  TEAM ||--|| WORKFLOW_DEFINITION : follows
  TEAM ||--o{ MODEL_SETTING : configures
  WORKFLOW_DEFINITION ||--|{ PHASE : orders
  PHASE ||--|{ STEP : has
  STEP }o--o{ PERSONA : invites
  STEP }o--o{ ARTIFACT_TYPE : produces
  SPRINT }o--|| WORKFLOW_DEFINITION : runs
  SPRINT ||--o{ INVITATION : sends
  INVITATION }o--|| PERSONA : to
  INVITATION }o--|| STEP : for
  PERSON }o--o{ PERSONA : plays
  ARTIFACT ||--o{ DRAFT : "is drafted as"
  DRAFT ||--o{ AI_TURN : "is changed by"
  AI_TURN }o--|| MODEL_SETTING : uses
  AI_TURN ||--|| RUN : "is recorded as"
  AI_TURN }o--o{ ARTIFACT : reads
```

A team follows one workflow definition, whose steps say which personas they invite and which artifact types they produce. A sprint runs the workflow and sends invitations step by step. A person drafts an artifact in turns with the AI; each turn reads chosen artifacts as context, changes the draft, and is recorded as a run.

## Stories (Step 1.2)

| ID | Story | Constraint it targets |
| --- | --- | --- |
| ST-030 | Define the team's workflow steps and who they invite | Each step knows its personas and artifact types |
| ST-031 | Choose the team's AI model | Any model, local or SaaS, with keys kept secret |
| ST-032 | Kick off a sprint and invite its personas | Work starts with the right people at the right step |
| ST-033 | Find my work in the sprint's workflow tree | Everyone sees where the sprint is and what is theirs |
| ST-034 | Draft an artifact in a conversation with the AI | Each turn updates the draft, and nothing changes unseen |
| ST-035 | See and choose what the AI reads | Context is visible, deliberate and permitted |
| ST-036 | Ask the AI for options | Alternatives are compared, and none is lost |
| ST-037 | Record every AI turn within budget | Attribution and cost stay visible |
| ST-038 | Draft alongside the other invited personas | People work in parallel, and each one's contribution is visible |
| ST-039 | Install SpecGait with a local AI model | AI drafting works as soon as SpecGait is installed, with no key or data leaving the server (added Dec 23, 2026) |

## Scope boundaries (Step 1.5)

Non-functional requirements are NFR-016 to NFR-019 in `nfrs/`. Open questions are OQ-030 to OQ-034 in `open-questions/`. Solution ideas for Phase 2 are IDEA-017 to IDEA-019 in `ideas/`, drafted early at the owner's request, and IDEA-020 (tailorable content templates) is in the backlog; the mockup is DS-012, a Phase 3 draft.

Out of scope:

- Reviewing and approving what is drafted (EP-002).
- Training or fine-tuning models; SpecGait only calls a model the team configures.
- Agents that act beyond drafting, such as running builds (Phases 6 and 7 keep their own autonomy levels in FND-003).
- Billing for model use; SpecGait shows tokens and cost but does not charge.

## Initial risk register (Step 1.5)

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-11 | A model key leaks into an artifact, prompt log or history | Keys are secrets outside the repository and never written to artifacts, runs or logs (NFR-017, BA-145, FND-004) |
| R-12 | AI edits change a draft without the person noticing | Each AI edit is highlighted with Keep and Undo until the person decides (BA-155) |
| R-13 | Confidential artifacts are sent to a SaaS model | Context is shown before sending, and restricted artifacts need the owner's approval for each send (BA-160, FND-004) |
| R-14 | Token costs run away during brainstorming | The step and epic budgets of FND-004 pause the conversation and notify the owner (BA-166) |
| R-15 | The AI's drafts look finished and get waved through review | Drafts carry who and which model wrote each part; review stays a human gate (BA-167, EP-002) |

## Definition of Done (Step 1.6)

Instantiated from the Feature template in FND-005.

- [ ] Every assertion in this epic is approved (Step 1.6)
- [ ] OQ-030 to OQ-034 are answered
- [ ] The seed evals are expanded into the sprint's locked suite (Step 5.3)
- [ ] Every assertion has a passing test or eval at its threshold
- [ ] Every increment has a review and a human approval (Step 6.7)
- [ ] SpecGait's own next epic is drafted in the authoring screen, with its AI turns recorded as runs
- [ ] Cost is within the epic budget in FND-004
