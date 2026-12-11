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
timestamp: merge          # the squash commit's time on main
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
  - Merging the pull request is the approval. Until the tool exists, the Coding Agent prepares this file
    in the pull request, with the artifacts' new status, before the approver reviews it. It takes effect
    only if the approver merges; to return or park instead, the approver says so in a PR comment and the
    agent records that outcome.
  - timestamp: write "merge" while the pull request is open; it means the time of the squash commit on main.
  - evidence: the pull request number.
-->
