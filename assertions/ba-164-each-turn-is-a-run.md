---
id: BA-164
type: assertion
title: Each turn is a run
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-037]
governed_by: [FND-001]
---

# BA-164 Each turn is a run

Given an AI turn, when it completes, then a run record holds the model, the context read, the tokens in and out, the cost if known, the person and the step, without the key or any secret.
