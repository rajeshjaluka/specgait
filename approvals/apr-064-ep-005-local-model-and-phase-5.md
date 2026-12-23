---
id: APR-064
type: approval
gate: phase-5
approves:
  - ADR-009@2
  - ST-039@1
  - BA-146@3
  - BA-175@1
  - BA-176@1
  - BA-177@1
  - BA-178@1
  - BA-179@1
  - IDEA-022@1
  - DS-013@1
group: tech-lead
quorum_policy: "1, overall"
membership: [rajeshjaluka]
approver: rajeshjaluka
approver_role: tech-lead
outcome: approve
timestamp: merge
evidence:
  - The owner's messages in the project thread on Dec 23, 2026 (Ollama and Qwen as the default for every installation, cloud key optional; "I am good with the two points"; keep the local model configurable)
  - The owner's choice of test layers on Dec 22 and 23, 2026
  - The pull request that adds this file
---

# APR-064 EP-005 local model by default, and the Phase 5 test design

## Notes

Takes effect when the pull request is merged. ADR-009 version 2: a configurable local model served by Ollama on the SpecGait server is the default (qwen3:8b suggested), with no key, localhost only and thinking output off; cloud models are optional with an API key. ST-039 and BA-175 to BA-179 cover installing it. DS-013 sets how EP-005 is tested; its pending tests follow in their own pull request.
