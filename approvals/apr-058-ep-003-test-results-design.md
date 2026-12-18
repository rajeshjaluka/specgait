---
id: APR-058
type: approval
gate: phase-4
approves:
  - ADR-008@1, DS-005@6, DS-008@3
group: developer
quorum_policy: "1, overall"
membership: [rajeshjaluka]
approver: rajeshjaluka
approver_role: developer
outcome: approve
timestamp: merge
evidence:
  - The owner's decisions on OQ-026 (APR-057)
  - The pull request that adds this file
---

# APR-058 ADR-008, DS-005 version 6 and DS-008 version 3

## Notes

Takes effect when the pull request is merged. ADR-008 approves the sax dependency for JUnit XML (FND-001). DS-005 version 6 adds `test_recorded` and `settings.tests`; DS-008 version 3 adds `test import`, `test record` and `test run [--agent]`.
