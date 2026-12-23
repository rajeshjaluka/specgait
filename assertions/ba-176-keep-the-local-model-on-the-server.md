---
id: BA-176
type: assertion
title: Keep the local model on the server
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-039]
governed_by: [FND-001]
---

# BA-176 Keep the local model on the server

Given an installation with a local model, when SpecGait starts or the model is saved, then it confirms the model server listens only on the server itself, and refuses to use one reachable from the network, saying how to fix it.
