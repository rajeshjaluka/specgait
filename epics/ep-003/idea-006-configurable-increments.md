---
id: IDEA-006
type: idea
title: Configurable increments with a review-size budget
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-003]
---

# IDEA-006 Configurable increments with a review-size budget

## Approach (sketch, not yet assessed)

An increment (INC) already exists in the workflow definition and links to what it delivers with `implements`. A pull request is one increment, so grouping is just choosing its `implements` links.

- **Default per team**, in the workflow definition:

  ```yaml
  increments:
    default: story             # story | epic | assertion | custom
    max_changed_lines: 400     # warning; generated files and fixtures excluded
  ```

- **Custom grouping:** `specgait increment new --implements ST-003-001 ST-003-002 OQ-021` creates an INC that lists exactly the chosen epics, stories, assertions or issues (open questions, signals, later bug reports).
- **Size check:** CI compares the PR's changed lines with the budget and warns, or suggests a split along story lines.
- **Traceability:** the PR description is generated from the INC, listing what it implements and which tests now pass.

## Open points for Phase 1 and 2

- Whether the size budget only warns or can block a merge.
- How "issues" are modelled: an existing type, or a new defect type.
- How EP-002's review interface shows an increment's scope.
