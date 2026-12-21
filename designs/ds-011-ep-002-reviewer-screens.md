---
id: DS-011
type: design
title: EP-002 reviewer screens
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-002, ST-002-001, ST-002-002, ST-002-003, ST-002-004, ST-002-006, IDEA-012]
governed_by: [FND-001, FND-002, NFR-007, NFR-008]
---

# DS-011 EP-002 reviewer screens (Phase 3)

The design baseline for the reviewer loop: see my queue (ST-002-001), review in context (ST-002-002), record an outcome (ST-002-003) and see where the work stands (ST-002-004). It came from clickable mockups that the owner reviewed on Dec 18 and Dec 21, 2026. The owner approved it as a baseline to improve on: further UX work is expected before and during the build.

![The reviewer screen](ds-011/reviewer-screen.png)

The clickable prototype is the "Hybrid" artboard on the design canvas "SpecGait reviewer screens". The screenshot above shows it with sample data.

## Steps 3.1 to 3.3: options and down-selection

| Option | What it was | Outcome |
| --- | --- | --- |
| Layout A | Three panes: queue, artifact, decision | Kept: the owner liked the three panels |
| Layout B | A queue page, then a review page for each item with a decision bar | Kept: the owner liked its review page |
| Hybrid | The owner's design: A's queue, two trackers, a decision panel and B's review page | **Chosen** |

## The screen

One screen with a queue on the left and four stacked panels on the right. At phone width the queue stacks above them (NFR-008).

| Panel | What it shows | Assertions |
| --- | --- | --- |
| 1. Queue | Items waiting for me, each with its sprint number, grouped as "Approve or return", "Confirm unaffected" and "Returned to you", oldest first; filters by gate; each item shows its lifecycle as small coloured dashes | BA-002-001-001 to BA-002-001-004 |
| 2a. Workflow phase | A tinted box headed by the sprint number (for example "Sprint 003"), then "Phase 4 of 8: Architecture" and the sprint's scope; below, the nine phases as segments: solid green done, green outline current, grey to come | BA-002-004-003, BA-002-004-005 |
| 2b. Artifact lifecycle | A white box: the artifact's ID and title on the left half, and its lifecycle as chevrons on the right half (done with a tick, current in blue, returned or stale in orange with "!", to come in grey). No names or dates | BA-002-004-004 |
| 3. Decision | "If you approve" with what would become stale, the gate's quorum and each recorded vote, then Park, Return with feedback and Approve as a role. Return and Park open a required text box. It stays in view while panel 4 scrolls | BA-002-002-005, BA-002-003-001 to BA-002-003-003, BA-002-003-006, BA-002-004-001 |
| 4. Review page | "What changed" first when there is an approved baseline, then the content with a Quote button beside each passage (quotes go into Return feedback), and a side column with links and the tests and evals with their latest results | BA-002-002-001 to BA-002-002-004, BA-002-003-004 |

After an outcome is recorded, the item leaves the queue, a confirmation says it was recorded in history, and the next item opens.

The screen follows the owner's hierarchy: each sprint goes through all the workflow phases, and each artifact within a phase has its own lifecycle. Rules from the owner's review, recorded in `docs/workflow.md` (PR 57): all artifacts of a sprint are in one phase, so the phase tracker belongs to the sprint and is the same for every item in the queue; a change to an earlier phase sends the sprint back (BA-002-006-003).

## Not yet designed (Step 3.4 gaps)

- Empty, loading, error and permission states. The prototype has only the empty queue.
- The screens for ST-002-005 (rework and resubmit), ST-002-006 (the revisit preview), ST-002-007 (parked items), ST-002-008 (sign in) and ST-002-009 (role permissions).
- A full phone layout and the accessibility pass (NFR-007: keyboard, screen reader, WCAG 2.2 AA). The prototype uses real buttons, labels and visible focus.
- The owner's further UX improvements.

These are added as new versions of this design before the stories that need them are built.

## Change log

- Version 1 (Dec 21, 2026): the reviewer loop, from the owner's hybrid layout.
