---
id: IDEA-019
type: idea
title: Live co-editing of drafts
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005]
addresses: [ST-038, OQ-033]
---

# IDEA-019 Live co-editing of drafts

**Draft for Phase 2.** Written early at the owner's request (Dec 22, 2026); it is reviewed at the Phase 2 gate after EP-005's Phase 1 gate.

## Approach (Step 2.1)

Several people edit one draft at once, as in a shared document, with each change merged in real time and attributed per person.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Low | No model calls |
| Compute | Medium | A real-time server |
| Dependencies | High | A real-time merging library; needs an ADR |
| Security | Medium | A long-lived connection per editor |
| Spec fit | Not in the spec | OQ-033 option B |
| Effort | High | Merging, presence, attribution |
| Confidence | Low | Not measured |

**Pros.** Fastest for pairs working on one artifact.

**Cons.** Heavy to build and to keep consistent with versioned history.

**Verdict.** Kept parked, chosen by the owner on Dec 22, 2026 ("I accept your recommendations for the rest"). Park for now; revisit if teams ask for it (OQ-033).
