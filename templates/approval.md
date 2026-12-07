---
id: APR-NNN
type: approval
gate: phase-N             # phase-0 ... phase-8, or a step such as 6.7
approves:                 # every artifact version this approval covers
  - FND-001@1
group: tech-lead          # approval group from FND-003
quorum_policy: "1, overall"   # the quorum and scope in effect when approving
membership: [rajeshjaluka]    # group members at the time of approval
approver: rajeshjaluka
approver_role: tech-lead
outcome: approve          # approve | return | park
timestamp: YYYY-MM-DDTHH:MM:SSZ
evidence:                 # pull request, review reports, test results
  - PR #N
---

# APR-NNN Approval of <what>

## Feedback

Required for return or park. Optional for approve.

## Notes

Anything the next reader needs, such as a condition attached to the approval.

<!-- Rules:
  - One file per approval, per approver. Never edit or delete an existing approval; record a new one instead.
  - Add this file after reviewing the pull request, as the last commit on its branch, then squash-merge.
    The squash puts the changes and the approval in one commit on main.
  - When quorum is met, the same commit changes each approved artifact's status from proposed to approved.
  - Fill in every field before committing: timestamp in UTC (ending in Z), and the pull request number as evidence.
-->
