---
id: FND-005
type: foundation
title: Definition of Done templates
version: 1
status: proposed
owner: rajeshjaluka
---

# FND-005 Definition of Done templates

One template per type of work. Each epic copies one into its own Definition of Done in Step 1.6. The locked test and eval baseline from Step 5.3 attaches to the sprint's Definition of Done.

Two rules:

1. A skip that is not listed in the template needs approval from the tech-lead group.
2. Any lane escalates to the Feature template as soon as it changes an assertion or an architecture decision.

## Feature

May skip: nothing.

- [ ] Spec baseline approved (1.6)
- [ ] Design baseline approved (3.5)
- [ ] ADRs approved (4.6)
- [ ] Tests and evals locked (5.3)
- [ ] Independent review of every increment (6.7)
- [ ] Readiness report clean (7.4)
- [ ] Production sign-off (7.5)
- [ ] Rollout plan approved (8.1)

## Hotfix

May skip: Phases 2 to 4, unless an ADR is affected.

- [ ] Assertion linked or added (1.3)
- [ ] Failing regression test written first (5.1)
- [ ] Review (6.7)
- [ ] Regression audit (7.3)
- [ ] Staged release (8.1)
- [ ] Incident record (8.3)

## Small change

May skip: Phases 2 to 4.

- [ ] Assertion updated (1.3)
- [ ] Tests updated (5.1)
- [ ] Review (6.7)
- [ ] Regression audit (7.3)
- [ ] Release (8.1)

## Model or prompt change

May skip: Phases 1 to 4 and Steps 6.1 to 6.5.

- [ ] Eval run (5.2, 7.3)
- [ ] Security scan (7.2)
- [ ] Staged release (8.1)
- [ ] Monitoring in place (8.2)

## Tech debt or refactor

May skip: Phases 1 to 3.

- [ ] ADR (4.1, 4.4)
- [ ] Characterization tests (5.1)
- [ ] Review (6.7)
- [ ] Regression audit (7.3)

## Spike

May skip: Phases 3 to 8.

- [ ] Ideas (2.1)
- [ ] Feasibility scorecard (2.2)
- [ ] Spike report with a continue or kill decision (2.3)
