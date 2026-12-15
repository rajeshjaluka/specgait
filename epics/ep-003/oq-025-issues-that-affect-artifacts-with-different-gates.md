---
id: OQ-025
type: open-question
title: Issues that affect artifacts with different gates
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003, IDEA-010, OQ-017]
affects: [BA-003-007-001, BA-003-007-002]
---

# OQ-025 Issues that affect artifacts with different gates

**Question.** An issue takes the gate of the artifact it affects (OQ-017). What if one issue affects artifacts with different gates, for example an assertion (business-user gate) and an ADR (developer gate)? Part 1 picks the rule; part 2 picks whether the rule is fixed or a team setting.

**Options.**

1. **One gate per issue.** An issue may only affect artifacts that share a gate; otherwise `new issue` refuses and names the gates.
   - Pros: each issue has one clear approver group; `decide` works unchanged; issues stay small and focused.
   - Cons: one real problem can become two or three issues; the person filing it must know which artifacts have which gates; the related issues need a way to point to each other.
2. **Every affected gate approves.** One issue can affect any artifacts and needs an approval from each affected gate's group.
   - Pros: one record per problem; the person filing it needs to know nothing about gates.
   - Cons: a new kind of approval rule whose groups change with the affected artifacts; the slowest group holds the issue; unclear status when one group approves and another returns it; adding an affected artifact mid-review changes who must approve; more code and tests.
3. **The strictest gate decides.** One issue, approved by a single group chosen by a fixed order (for example tech-lead before developer before business-user).
   - Pros: one issue and one approval; simple.
   - Cons: a group whose artifact the issue changes may never review it, which weakens the gate and goes against OQ-017.
4. **One gate per issue, split automatically.** As option 1, but when the affected artifacts have different gates, `new issue` creates one issue per gate with the same description, each linked to the others.
   - Pros: option 1's clear approvals, and the person filing it needs to know nothing about gates; the problem stays traceable across its issues.
   - Cons: several issues for one problem; needs a link between sibling issues (a new link type, or `relates_to` if added); a little more work in `new issue`.

5. **One gate to accept the problem; each fix through its own gate.** A fixed group (for example developer, or a triage group) approves the issue as "a real problem"; the new version of each affected artifact is then approved by that artifact's usual group, as every change already is.
   - Pros: one record per problem and one approver for the issue; every actual change still passes the right gate through existing rules.
   - Cons: changes OQ-017's decision that an issue takes the gate of the artifact it affects, so OQ-017 and BA-003-007-002 would need new versions; needs a choice of which group accepts issues.

**Part 2: fixed or configurable.**

- **A. Fixed: one rule for everyone.**
  - Pros: least code and tests; every team behaves the same, so docs, evals and support stay simple; no question of who may change it.
  - Cons: one rule may not fit every team (a regulated team may want option 2); changing it later needs a new spec version for everyone.
- **B. A team setting allowing every option.**
  - Pros: most flexible.
  - Cons: five approval paths to build, test and show in the browser; option 3 would let a team approve an artifact without its owners reviewing it, which defeats SpecGait's purpose; results differ by team.
- **C. A team setting limited to safe options, with a default.** For example `issues.multi_gate: refuse | split | all | accept` in the workflow definition's settings, default `split`; option 3 is never allowed.
  - Pros: teams choose, and every option keeps each artifact's owners reviewing changes; most teams never touch the default.
  - Cons: up to four paths to build and test; changing the setting is an approval rule (the workflow definition's gate, with history, per OQ-022); each issue must record the mode it was created under, so only new issues follow a changed setting.
- **D. Fixed now, built so it can become a setting later.** One rule for EP-003, kept in one place in the code (an issue approval policy), so adding C later is a small change.
  - Pros: Sprint 002 stays small, with no guessing about what teams need.
  - Cons: a team that needs a different rule waits for a later release.
- **E. C with only some modes built now.** The setting exists with `refuse` and `split` built in Sprint 002 (they share almost all their code); `all` and `accept` are listed as planned and refused until built.
  - Pros: the setting's shape is fixed now and teams can already choose between two modes; little extra cost over D.
  - Cons: a setting with values that are refused can confuse; slightly more to build and document than D.

**Recommended (Coding Agent).** Part 1: option 4 (split automatically). Part 2: D or E; never allow option 3.

**Decision (part 1).** Option 4: split automatically

**Decision (part 2).** Option D: fixed now, built so it can become a setting later.

**Effect on the spec (added by the Coding Agent).** When the affected artifacts have different gates, `specgait new issue` creates one issue per gate with the same description, each linked to the others by a new non-spreading link type (named in DS-005 version 4). Each issue takes the gate of the artifacts it affects, as OQ-017 decided. BA-003-007-001 needs version 2 to say this. The rule lives in one place in the code (an issue approval policy), so a team setting can be added later without a redesign; the "strictest gate decides" option is never offered.
