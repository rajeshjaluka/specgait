---
id: APR-014
type: approval
gate: phase-3
approves:
  - DS-002@3
group: business-and-developer
quorum_policy: "1, per_role"
membership: [rajeshjaluka (business-user), rajeshjaluka (developer)]
approver: rajeshjaluka
approver_role: developer
outcome: approve
timestamp: merge
evidence:
  - The pull request that adds this file
  - ADR-002
---

# APR-014 DS-002 version 3 (developer)

## Notes

Takes effect when the pull request is merged. Adds the `merged` history action, the `init` and `merge-history` commands and the `merge_conflict` error code, from ADR-002.
