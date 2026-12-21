---
id: OQ-028
type: open-question
title: Where story and assertion files live
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-004]
affects: [BA-004-002-001]
---

# OQ-028 Where story and assertion files live

**Question.** Stories and assertions sit under their epic's folder. Where do they live once a move can change their epic?

| Option | Pros | Cons |
| --- | --- | --- |
| A. Folders by type, as designs and ADRs already are (`stories/`, `assertions/`) | A move never changes a file's path; matches FND-001's "links, not folders, carry relationships" | One epic's files are no longer in one folder; the tree view (IDEA-016) covers browsing |
| B. Keep epic folders, and move the file on a move | Familiar browsing | Paths change on a move; for a many-to-many item, the folder can contradict the links |

**Proposed answer.** A.

**Decision.** A, chosen by the owner on Dec 21, 2026: "we will implement the tree idea which traces the links then we don't need to rely on a folder structure for stories under epic; they can be separate independent folders." Whether NFRs, open questions, ideas and evals, which also sit in epic folders today, move to type folders too is still to be confirmed; the proposal is yes, so no artifact sits inside another's folder.
