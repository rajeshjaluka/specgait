---
id: APR-012
type: approval
gate: phase-4
approves:
  - DS-003@2
  - ADR-001@1
  - ADR-002@1
  - ADR-003@2
  - ADR-004@1
  - DS-004@1
  - DS-005@1
group: developer
quorum_policy: "1, overall"
membership: [rajeshjaluka]
approver: rajeshjaluka
approver_role: developer
outcome: approve
timestamp: merge
evidence:
  - The pull request that adds this file
  - Owner's choices 1B, 2A, 3B, 4A (Dec 11, 2026)
---

# APR-012 Phase 4 architecture baseline for EP-001

## Notes

Takes effect when the pull request is merged. Covers the options analysis with the owner's choices, the four ADRs, the threat model with risks R-4 to R-6 accepted by the owner, and the schemas and budgets. ADR-003 version 2 approves the dependencies ajv, ajv-formats, yaml, commander, @typespec/compiler, @typespec/json-schema and json-schema-to-typescript.
