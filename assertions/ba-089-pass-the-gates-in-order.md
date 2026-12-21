---
id: BA-089
type: assertion
title: Pass the gates in order
version: 1
status: proposed
owner: rajeshjaluka
former_ids: [BA-002-011-003]
derives_from: [ST-018]
governed_by: [FND-002]
---

# BA-089 Pass the gates in order

Given a sprint, when its current phase's gate is passed, then the sprint moves to the next phase in the definition's order. It never skips a phase, and it moves back only by a revisit (BA-068).
