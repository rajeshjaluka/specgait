---
id: BA-178
type: assertion
title: Add a cloud model with a key
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-039]
governed_by: [FND-001]
---

# BA-178 Add a cloud model with a key

Given an installation using a local model, when an admin adds a cloud model naming the environment variable that holds its key, then the model is checked as in BA-177, becomes an allowed model people can switch to in the chat, and the key itself is never written to an artifact, run record, log or prompt.
