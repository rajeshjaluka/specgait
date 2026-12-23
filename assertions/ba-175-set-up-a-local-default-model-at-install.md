---
id: BA-175
type: assertion
title: Set up a local default model at install
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [ST-039]
governed_by: [FND-001]
---

# BA-175 Set up a local default model at install

Given a server that meets the minimum hardware, when SpecGait is installed by following its instructions, then Ollama runs on the same server with the chosen model pulled (qwen3:8b suggested), and the team settings list it as the default model with base URL `http://localhost:11434/v1` and credential source `none`.
