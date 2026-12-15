---
id: APR-030
type: approval
gate: phase-5
approves:
  - DS-006@4
group: developer
quorum_policy: "1, overall"
membership: [rajeshjaluka]
approver: rajeshjaluka
approver_role: developer
outcome: approve
timestamp: merge
evidence:
  - The owner's decision on Dec 14, 2026 to time the load test as the median of 5 runs
  - The pull request that adds this file
---

# APR-030 DS-006 version 4: median timing for the load budget test

## Notes

Takes effect when the pull request is merged. Changes how the T-11 NFR-004 test measures (one warm-up, then the median of 5 timed runs); the 1,400 ms threshold is unchanged. Recorded because DS-006 requires an approval for any change that could weaken a test.
