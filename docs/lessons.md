# Lessons from running the workflow (Step 8.4)

Each lesson is applied to a foundation artifact or the workflow, or dropped with a reason.

| ID | Date | Lesson | Applied to |
| --- | --- | --- | --- |
| L-001 | Dec 11, 2026 | Running gates by hand in git (branches, approval commits, timestamps, conflicts) left the owner following steps without knowing why. A gate should be one decision: review and approve. Branches stacked on unmerged work caused the conflicts. | `docs/workflow.md` and `templates/approval.md`: merging is the approval and the Coding Agent does all git work, one pull request at a time from the latest `main`. Product: EP-002 must hide git entirely (NFR-012). |
| L-002 | Dec 11, 2026 | In Phase 3 the Coding Agent compared two storage options, picked one and wrote the full contract before the owner had seen the options; the owner then chose the other one and the work was redone. | FND-001 version 3, Decision rules: agents present options and wait for the owner's choice before deciding or designing. |
| L-003 | Dec 11, 2026 | In Step 4.1 the Coding Agent recommended zod (TypeScript-first) for the file formats, assuming only TypeScript would touch them. The owner pointed out that SpecGait builds applications in any language, which flipped the choice to JSON Schema first. | `docs/workflow.md` Step 4.1: the options analysis first names who will read or write what is being decided, including tools in other languages. |
| L-004 | Dec 11, 2026 | The Coding Agent wrote the format contracts as hand-written JSON Schema. The owner found them too verbose and long to review, and asked for one object per block with one line per field. | ADR-003 version 2: TypeSpec is the source and JSON Schema is generated. `docs/workflow.md` Step 4.5: contracts are readable by reviewers. |
| L-005 | Dec 11, 2026 | Merged pull requests left their branches behind (14 by Phase 6), so the owner could not tell which work was active. | Repository setting "automatically delete head branches" is on, and merged branches were deleted. `docs/workflow.md` Repository conventions: delete a branch when its pull request merges. Product: ST-003-001. |
