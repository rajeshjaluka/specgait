---
id: IDEA-020
type: idea
title: A default content template per artifact type, tailored per SpecGait instance
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-005]
addresses: [ST-030, ST-034]
---

# IDEA-020 A default content template per artifact type, tailored per SpecGait instance

**Backlog.** Logged at the owner's request on Dec 22, 2026.

## Approach (Step 2.1)

Every artifact type ships with a default content template: the sections a new draft starts with, such as a story's statement, constraint, graph entities and acceptance notes, or an ADR's context, options, decision and consequences. Each SpecGait instance can tailor these templates for its own teams (rename, add, remove or reorder sections, and add guidance for each section). A tailored template is a versioned artifact like the workflow definition (ADR-005), so changes are reviewed at a gate and every draft records the template version it started from. The authoring screen counts filled sections against the template (BA-153), and the AI drafts to it.

**Assumptions.** Templates hold structure and guidance only; validation rules stay in the schemas (ADR-003).

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | Low | Templates add a little context to each AI turn |
| Compute | Low | Files read with the workflow definition |
| Dependencies | Low | None |
| Security | Low | Templates hold no secrets |
| Spec fit | Partly in the spec | BA-153 starts drafts from the step's template; tailoring per instance needs its own story |
| Effort | Medium | Defaults for each type, a tailoring format, and template versions on drafts |
| Confidence | Medium | Not measured |

**Pros.** Teams and domains (software, policy documents, others) shape artifacts to their own practice without changing SpecGait. The AI gets a clear target, and reviewers see consistent artifacts.

**Cons.** Tailored templates can drift from what other features expect, such as the sections the coverage report reads. Changing a template mid-sprint leaves drafts on two versions.

**Verdict.** Backlog, chosen by the owner on Dec 22, 2026 ("I accept your recommendations for the rest"). Consider it with ST-030, where teams define their workflow steps.
