# Lessons from running the workflow (Step 8.4)

Each lesson is applied to a foundation artifact or the workflow, or dropped with a reason.

| ID | Date | Lesson | Applied to |
| --- | --- | --- | --- |
| L-001 | Dec 11, 2026 | Running gates by hand in git (branches, approval commits, timestamps, conflicts) left the owner following steps without knowing why. A gate should be one decision: review and approve. Branches stacked on unmerged work caused the conflicts. | `docs/workflow.md` and `templates/approval.md`: merging is the approval and the Coding Agent does all git work, one pull request at a time from the latest `main`. Product: EP-002 must hide git entirely (NFR-012). |
