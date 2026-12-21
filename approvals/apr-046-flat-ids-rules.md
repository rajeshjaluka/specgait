---
id: APR-046
type: approval
gate: phase-0
approves:
  - FND-001@7
  - WF-001@5
group: tech-lead
quorum_policy: "1, overall"
membership: [rajeshjaluka]
approver: rajeshjaluka
approver_role: tech-lead
outcome: approve
timestamp: merge
evidence:
  - The owner's message on Dec 21, 2026 ("Renumber existing IDs, update the folder structure, and move files if necessary")
  - The pull request that adds this file
  - workflow/wf-001/history.jsonl, lines 13 and 14 (saved and submitted by the agent; the tech-lead approval is the owner's to record)
---

# APR-046 Flat numbering and type folders in FND-001 and WF-001

## Notes

Takes effect when the pull request is merged. FND-001 version 7 and WF-001 version 5 number every type on its own and give each type its own folder (EP-004, OQ-027, OQ-028).

The renumbering also rewrote IDs, file names and paths inside approved artifacts without new versions: the content is otherwise unchanged, each renumbered file lists its old ID in `former_ids`, and `docs/id-map.md` lists every pair. No file in `approvals/` or `runs/` was changed.
