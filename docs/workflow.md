# AI-Driven Software Engineering Workflow

Oct 21, 2026 · @Rajesh Jaluka · Last updated Dec 21, 2026

This document is the single description of the SpecGait workflow. It lives in the repository at `docs/workflow.md`; changes to it go through a pull request like any other artifact. Project-specific rules (technology choices, ID format, approval groups, budgets) live in the foundation artifacts FND-001 to FND-005, which this document refers to but does not repeat.

## Purpose and principles

This workflow brings the discipline of traditional software engineering to AI-driven delivery: every step produces a named, versioned artifact, and a human approves at each gate. It is iterative, not sequential. Any phase can reopen an earlier one, and the re-entry rules in the cross-cutting section say what becomes stale when it does.

- **Artifact first.** A step is done when its artifact exists, is linked to its parent, and is approved.
- **The spec is the source of truth.** Designs, tests, evals and code all derive from the Behavioral Assertions.
- **Fail fast and cheap.** Feasibility checks, low-fidelity design and skeleton prototypes come before expensive work.
- **Humans gate, agents draft.** Each step has an autonomy level: draft only, act with approval, or act within a budget.
- **Everything is traceable.** Every artifact links to its parent and children, including agent runs and production signals.
- **Close the loop.** Production signals create new epics.

### Roles

| Role | Responsibility |
| --- | --- |
| Business User | Owns the problem, scenarios and value; approves intent, design and release readiness |
| Product Manager | Shapes epics into stories and ranks the backlog |
| Developer | Reviews architecture, code and tests; gatekeeper for technical decisions |
| Tech Lead | Owns foundations: standards, security policy, autonomy levels, budgets |
| Release Owner | Approves rollout and owns production operations |
| Coding Agent | Drafts specs, designs, architecture, code, tests and evals within its autonomy level |
| Reviewer Agent | Independent agent that reviews the Coding Agent's work and has not seen how it was produced |

## What changed from the draft

The revised workflow has 9 phases and 46 steps, up from 6 phases and 25 steps. Every original step is kept; the additions close gaps in context, security, test timing, review and operations. Steps are numbered phase.step (for example 4.2), so inserting a step never renumbers the rest.

| Change | Draft | Revised | Why |
| --- | --- | --- | --- |
| Foundations phase | None | Phase 0 | Agents need standing context: glossary, standards, policy, budgets, Definition of Done |
| Tests and evals earlier | After full maturation (draft steps 22-23) | Phase 5, before Build | Tests derived from the spec let the agent build against a failing suite |
| Release and operate | Ends at production sign-off | Phase 8 | Most AI failures (drift, cost, quality) appear after release |
| Security spread across phases | One check (draft step 5) | Steps 2.2, 4.2, 7.2 | Needs a threat model at design time and scans at verification time |
| Non-UI path | UI assumed | Contract variant in Phase 3 | APIs, pipelines and agent-to-agent features have no screens |
| Feasibility spike | None | Step 2.3 | Stops a high-fidelity design the backend cannot support from being approved |
| Agent work as an artifact | Implicit | Run ledger and independent review (steps 6.7, 7.4) | Prompts, tool calls, cost and decisions must be reviewable |
| Numbering | Phase 5 said 16-23 but held 16-21; Phase 6 said 24-27 but held 22-25 | phase.step throughout | Removes the mismatch |

### Where each draft step went

| Draft steps | Revised steps |
| --- | --- |
| 1-3 Epic, stories, scenarios | 1.1, 1.2, 1.3 |
| 4-6 Ideation, feasibility, sprint alignment | 2.1, 2.2, 2.4 |
| 7-11 Low-fi to sign-off | 3.1 to 3.5 |
| 12-15 Architecture to gatekeeper | 4.1, 4.3, 4.4, 4.6 |
| 16-21 Skeleton to maturation | 6.1 to 6.6 |
| 22-23 Test generation and guardrail review | 5.1, 5.2, 5.3 |
| 24-25 Agentic testing, regression audit and sign-off | 7.1, 7.3, 7.5 |

## Workflow at a glance

The workflow has a foundation phase that feeds all work, eight gated phases, and a loop from production back to new epics.

```mermaid
flowchart LR
  P0[0 Foundations] --> P1[1 Intent and Spec]
  P1 -->|gate: User| P2[2 Feasibility]
  P2 -->|gate: User + Dev| P3[3 Experience Design]
  P3 -->|gate: User + Dev| P4[4 Architecture]
  P4 -->|gate: Dev| P5[5 Test and Eval Design]
  P5 -->|gate: Dev| P6[6 Build]
  P6 -->|gate: Dev per increment| P7[7 Verification]
  P7 -->|gate: User + Dev| P8[8 Release and Operate]
  P8 -->|signals become epics| P1
  P8 -->|retrospective| P0
```

Read left to right, then down. Business User is shortened to User and Developer to Dev. Any phase can reopen an earlier one; the re-entry rules say what becomes stale.

| Phase | Purpose | Steps |
| --- | --- | --- |
| 0 Foundations | Give agents durable context, limits and Definition of Done templates | 0.1 to 0.5 |
| 1 Intent and Spec | Turn business needs into testable Behavioral Assertions | 1.1 to 1.6 |
| 2 Feasibility and Prioritization | Kill unviable ideas cheaply and rank the rest | 2.1 to 2.4 |
| 3 Experience Design | Low-fidelity to high-fidelity design, or interface contracts | 3.1 to 3.5 |
| 4 Architecture | Data contracts, threat model and decision records | 4.1 to 4.6 |
| 5 Test and Eval Design | Define done for the sprint scope before building | 5.1 to 5.3 |
| 6 Build | Skeleton, refine, bind to design, harden, independent review | 6.1 to 6.7 |
| 7 Verification | Prove the product meets the spec and is safe to ship | 7.1 to 7.5 |
| 8 Release and Operate | Roll out safely, watch, learn and feed back | 8.1 to 8.5 |

## Phase 0: Foundations

Phase 0 gives every agent durable context and limits before any epic starts. It runs once per product or repository, then is updated continuously from Step 8.4. **Gate:** Tech Lead.

Phase 0 can be owned by one or more stakeholders, such as a Tech Lead, security and a platform team. Its gate uses an approval group and quorum like any other gate.

### 0.1 Project constitution

The agent-readable rules that apply to every task: architecture principles, coding standards, naming, testing expectations, allowed libraries, branching and review rules.

- **Owner:** Tech Lead. The Coding Agent drafts it from existing repositories and docs.
- **Artifact:** Project constitution, versioned and machine-readable.
- **Done when:** the Tech Lead approves it and agents load it at the start of every run.

### 0.2 Domain glossary and knowledge base

Defines the domain's entities and terms (for example Nurse, Shift, Certification) and links reference material such as existing systems, data dictionaries and regulations.

- **Owner:** Product Manager with the Business User. The agent proposes entries from documents.
- **Artifact:** Glossary and domain knowledge index. It seeds the Problem Context Graph in Step 1.1.
- **Done when:** every term used in a spec resolves to a glossary entry.

### 0.3 Autonomy and permissions matrix

Sets whether the agent drafts only, acts with approval, or acts autonomously within budget. The level is set per phase, and a step inherits its phase's level unless the matrix overrides it for that step. Also lists allowed tools, repositories, environments and data access. It also defines the approval group and quorum for each gate.

- **Owner:** Tech Lead.
- **Artifact:** Autonomy matrix (FND-003), reviewed after each retrospective and loosened as agents earn trust.
- **Done when:** every phase has an autonomy level, every step override is listed, and every gate has a group and quorum.

### 0.4 Budgets and security policy

Sets token, API and compute budgets per epic, per step and in production. Adds security rules: data classification, secrets handling, prohibited actions and compliance obligations.

- **Owner:** Tech Lead with security.
- **Artifact:** Budget policy and security and compliance policy.
- **Done when:** both are machine-checkable, so an agent can test a planned action against them.

### 0.5 Definition of Done templates

Reusable checklists by work type, one per lane: Feature, Hotfix, Small change, Model or prompt change, Tech debt, and Spike. Each lists the required artifacts, tests, evals, reviews and sign-offs, and the steps it may skip (see Fast lanes).

- **Owner:** Tech Lead and Developers.
- **Artifact:** DoD templates (FND-005), instantiated for each epic in Step 1.6.
- **Done when:** the Tech Lead approves them at the Phase 0 gate.

## Phase 1: Intent and Spec

Phase 1 converts a messy business need into strict, structured parameters an agent can reason against and be tested against. **Gate:** Business User approves the spec baseline.

### 1.1 Epic intake and Problem Context Graph

*Draft step 1.* The Business User shares an Epic describing a broad domain problem, such as hospital nurse scheduling. The Coding Agent structures it into a Problem Context Graph of domain entities (Nurses, Shifts, Certifications) and their relationships, linked to the glossary.

- **Owner:** Business User supplies the epic; Coding Agent builds the graph.
- **Artifact:** Epic record and Problem Context Graph.
- **Done when:** the Business User confirms the graph matches their understanding of the domain.

### 1.2 Story breakdown

*Draft step 2.* The Business User or Product Manager breaks the Epic into stories that each target a specific constraint, such as tracking skills, competencies or certifications. The agent proposes splits and flags overlaps between stories.

- **Owner:** Product Manager.
- **Artifact:** Stories linked to the epic and to the graph entities they touch.
- **Done when:** each story is small enough to finish in one sprint and can be tested on its own.

### 1.3 Scenarios and Behavioral Assertions

*Draft step 3.* The Business User writes concrete scenarios, for example "If no nurse has matching skills, look for substitutable skills." The agent translates each into formal Behavioral Assertions in Given/When/Then acceptance-criteria format, adding negative and edge cases for the user to accept or reject.

- **Owner:** Business User; agent drafts.
- **Artifact:** Behavioral Assertions, each with a stable ID linked to its story.
- **Done when:** the Business User confirms every assertion says what they meant.

### 1.4 Ambiguity and conflict analysis

*New.* The agent checks the assertions for contradictions, gaps, undefined terms and unstated assumptions, including conflicts with existing system behavior. It raises questions instead of guessing.

- **Owner:** Coding Agent; Business User answers.
- **Artifact:** Ambiguity and conflict report and an open-question list with owners.
- **Done when:** every blocking question is answered or explicitly deferred.

### 1.5 Non-functional requirements and scope boundaries

*New.* Captures latency, scale, accuracy, availability, privacy, compliance, explainability and cost ceilings, plus an explicit out-of-scope list.

- **Owner:** Product Manager with the Business User and Tech Lead.
- **Artifact:** Non-functional requirements, out-of-scope list and an initial risk register.
- **Done when:** each requirement is measurable (a number or a pass/fail check).

### 1.6 Seed evals and spec approval

*New.* The agent drafts initial eval cases for each assertion, including adversarial inputs, and instantiates the Definition of Done template for this epic. The Business User then approves the spec baseline.

- **Owner:** Coding Agent drafts; Business User approves.
- **Artifact:** Seed eval cases, epic-specific Definition of Done and a versioned, approved spec baseline. The epic's Definition of Done lists what the epic needs; the locked test and eval baseline from Step 5.3 attaches to the sprint's Definition of Done. An epic is done when its own checklist is complete and the sprint baseline's tests and evals that verify its assertions pass.
- **Done when:** the baseline is marked Approved. Later changes follow the re-entry rules.

## Phase 2: Feasibility and Prioritization

Phase 2 kills unviable paths before any code or UI is designed. **Gate:** Business User and Developer agree on the ranked backlog.

### 2.1 Ideation

*Draft step 4.* The Developer brainstorms solution ideas with the Coding Agent to cover the problem space defined by the spec. The agent proposes alternatives, including non-AI and hybrid approaches.

- **Owner:** Developer; agent contributes.
- **Artifact:** Idea list, each with a short approach summary, assumptions and links to the stories and assertions it addresses.
- **Done when:** every approved story is covered by at least one idea.

### 2.2 Architectural feasibility check

*Draft step 5.* The Coding Agent evaluates each idea against standard constraints: estimated token and API cost, compute feasibility, structural dependencies and security risks. It also checks data availability and compliance fit.

- **Owner:** Coding Agent; Developer reviews.
- **Artifact:** Feasibility scorecard per idea, with the evidence behind each score and a confidence level. The scorecard may live in the idea's own file.
- **Done when:** every idea has a scorecard and any idea that breaks a budget or policy from Phase 0 is flagged.

### 2.3 Spikes and kill criteria

*New.* For ideas with high uncertainty, the Developer defines kill criteria up front (for example, drop the idea if accuracy on a sample dataset is below a stated threshold) and the agent runs a time-boxed spike against them.

- **Owner:** Developer; Coding Agent runs the spike.
- **Artifact:** Spike report with results against the kill criteria and a continue or kill decision.
- **Done when:** each risky idea is either validated or killed with the reason recorded.

### 2.4 Scoring and sprint alignment

*Draft step 6.* The Business User and Developer review the agent-scored ideas and prioritize the sprint backlog by value, cost, risk and effort.

- **Owner:** Business User and Developer.
- **Artifact:** Ranked backlog, sprint commitment, and a record of parked ideas with reasons, so they are not lost and are not re-proposed by accident.
- **Done when:** both approve the backlog at the Phase 2 gate.

## Phase 3: Experience Design

Phase 3 fails fast visually: design low-fidelity first, validate, and build high-fidelity only once there is alignment. For work without a screen (APIs, pipelines, agent-to-agent features), the same steps produce interface contracts and example interactions instead of mockups. **Gate:** Business User and Developer approve the design baseline.

### 3.1 Low-fidelity mockups and flows

*Draft step 7.* The Coding Agent creates low-fidelity wireframes and user flows for the prioritized ideas. Non-UI variant: draft API contracts, sequence examples or conversation scripts.

- **Owner:** Coding Agent.
- **Artifact:** Wireframes and flows, or contract sketches, each linked to the assertions it satisfies.
- **Done when:** every prioritized idea has a low-fidelity version a reviewer can react to.

### 3.2 Initial feedback loop

*Draft step 8.* The Business User and Developer review the low-fidelity work and give feedback. The agent records each comment against the artifact and flags any that change an assertion, which reopens Step 1.3.

- **Owner:** Business User and Developer.
- **Artifact:** Feedback log linked to the design elements and assertions it touches.
- **Done when:** every comment is resolved, deferred with a reason, or converted into a spec change.

### 3.3 Idea down-selection

*Draft step 9.* The Coding Agent uses the feedback to narrow the field to the one or two winning concepts and states why the others were dropped.

- **Owner:** Coding Agent proposes; Business User and Developer confirm.
- **Artifact:** Down-selection record with rationale.
- **Done when:** one or two concepts remain and the others are parked with reasons.

### 3.4 High-fidelity design

*Draft step 10.* The Coding Agent generates pixel-perfect interactive mockups and components for the final concepts, covering empty, loading, error and permission states and accessibility requirements. Non-UI variant: a full contract specification with worked examples (for example OpenAPI or event schemas, and prompt and response formats).

- **Owner:** Coding Agent.
- **Artifact:** Interactive mockups or complete contract specification, using the project's design system where one exists.
- **Done when:** all states in the assertions are represented.

### 3.5 Human sign-off on design

*Draft step 11.* The Business User and Developer hold a final design review. The Developer confirms the design is consistent with the spike results from Step 2.3.

- **Owner:** Business User and Developer.
- **Artifact:** Approved design baseline, versioned.
- **Done when:** both approve. A later design change that affects an assertion or architecture marks downstream artifacts stale.

## Phase 4: Architecture

Phase 4 defines the data contracts, tools and system schemas that the build and the tests will depend on. **Gate:** the Developer acts as gatekeeper and signs off the ADRs.

### 4.1 Architectural exploration

*Draft step 12.* The Coding Agent explores backend options based on the approved design, for example state machines versus heuristic solvers versus constraint solvers for scheduling, and where a model call is justified at all.

- **Owner:** Coding Agent.
- **Artifact:** Options analysis comparing each option against the non-functional requirements, budgets and spike results.
- **Done when:** at least two viable options are compared, including a simpler non-AI baseline.
- **Ask first:** who will read or write what this decides, including tools in other languages. The owner reviews the options and chooses before any ADR is written (FND-001 decision rules).

### 4.2 Threat model and risk review

*New.* The agent drafts a threat model: data flows, trust boundaries, prompt injection and data leakage paths, tool permissions and abuse cases, checked against the security policy from Step 0.4.

- **Owner:** Coding Agent drafts; Developer and security review.
- **Artifact:** Threat model with mitigations, and an updated risk register.
- **Done when:** every identified risk has a mitigation, an acceptance by a named owner, or a change to the design.

### 4.3 Technical review

*Draft step 13.* The Developer reviews the architectural options, evaluates edge cases and failure modes, and challenges the agent's assumptions.

- **Owner:** Developer.
- **Artifact:** Review notes linked to the options and threat model.
- **Done when:** all objections are resolved or recorded.

### 4.4 ADR generation and topology

*Draft step 14.* The Coding Agent recommends a primary architecture and outputs machine-readable Architecture Decision Records and Mermaid.js diagrams of the data topology. Each ADR states the context, decision, alternatives considered, consequences and how reversible the decision is.

- **Owner:** Coding Agent.
- **Artifact:** ADRs and Mermaid topologies, each linked to the assertions and requirements that drove it.
- **Done when:** every significant decision in the options analysis has an ADR.

### 4.5 Interface contracts and budgets

*New.* Defines the data schemas, tool definitions and API contracts between components, and sets latency, cost and quality budgets for each component.

- **Owner:** Coding Agent drafts; Developer reviews.
- **Artifact:** Versioned schemas and contracts, and a budget table.
- **Done when:** contracts are machine-readable and the sum of component budgets fits the epic's overall budget.
- **Readable by reviewers:** contracts are written in a compact form with one line per field (TypeSpec in this repository), and machine formats are generated from it.

### 4.6 Gatekeeper approval

*Draft step 15.* The Developer reviews the formalized ADRs, threat model and contracts and signs off.

- **Owner:** Developer.
- **Artifact:** Approved architecture baseline.
- **Done when:** the baseline is approved. A returned or superseded ADR reopens Phase 4 and marks Phase 5 and Phase 6 artifacts that depend on it as stale.

## Phase 5: Test and Eval Design

Phase 5 defines "done" before building. It moves the draft's spec-driven testing (steps 22-23) ahead of the build, so the agent builds against a failing suite and cannot grade its own work after the fact. **Gate:** Developer locks the test and eval baseline.

Phase 5 runs at sprint level. One test and eval baseline covers every epic, story and scenario in the sprint scope agreed in Step 2.4, however many there are.

### 5.1 Spec-driven test generation

*Draft step 22, first half.* The Coding Agent generates deterministic unit and integration tests from the Behavioral Assertions and the interface contracts. They are expected to fail until the build satisfies them.

- **Owner:** Coding Agent.
- **Artifact:** Unit and integration test suites, each test linked to the assertion or contract it checks.
- **Done when:** every assertion and contract has at least one test and the suite runs, and fails, against an empty implementation.

### 5.2 AI evaluation suite

*Draft step 22, second half.* The agent extends the seed evals from Step 1.6 into a full AI evaluation suite: golden datasets (for example reference schedules with known-correct outcomes), grading rubrics, automated graders, hallucination checks, and pass thresholds for accuracy, latency and cost.

- **Owner:** Coding Agent drafts; Business User supplies or confirms golden data.
- **Artifact:** Golden datasets, rubrics, grader definitions and thresholds.
- **Done when:** the suite covers the non-functional requirements and the threat model's abuse cases as well as the assertions.

### 5.3 Reviewing the guardrails

*Draft step 23.* The Developer reviews the test schemas and evaluation criteria so the Definition of Done is ironclad: checks coverage, tests that are too easy to pass, and thresholds that are not defensible.

- **Owner:** Developer.
- **Artifact:** Locked test and eval baseline attached to the sprint's Definition of Done.
- **Done when:** the Developer approves. Weakening a test or threshold after this point needs explicit approval and is logged.

## Phase 6: Build

Phase 6 builds an executable skeleton, tests its bounds, then matures it into the final product in small, reviewable increments. Throughout, the system keeps an **agent run ledger**: prompts, tool calls, files changed, tokens spent and decisions taken, linked to the step that triggered them. **Gate:** Developer approves each increment.

### 6.1 Functional skeleton (low-fidelity prototype)

*Draft step 16.* The Coding Agent creates an early executable prototype focused only on core algorithm mechanics, such as the scheduling logic, ignoring full UI and data fetching. It runs against the Phase 5 tests from the start.

- **Owner:** Coding Agent.
- **Artifact:** Skeleton code in a small pull request, with its run ledger entry.
- **Done when:** the core tests run and the skeleton's results can be inspected.

### 6.2 Core loop review

*Draft step 17.* The Developer reviews the skeleton's code and structural performance against the ADRs and budgets.

- **Owner:** Developer.
- **Artifact:** Review comments linked to code and to the ADR each one concerns.
- **Done when:** every comment is accepted for fixing, rejected with a reason, or escalated to Phase 4.

### 6.3 Refinement loop

*Draft step 18.* The Coding Agent refines the internal logic based on the Developer's critique and repeats until the exit criteria are met.

- **Owner:** Coding Agent.
- **Artifact:** Revised code and a change summary per iteration.
- **Done when:** the core tests pass and performance is within the budget set in Step 4.5.

### 6.4 High-fidelity interactive prototype

*Draft step 19.* The Coding Agent binds the backend logic to the approved high-fidelity design, producing a fully interactive prototype. Non-UI variant: bind the logic to the real interface contracts.

- **Owner:** Coding Agent.
- **Artifact:** Interactive prototype connected to the working core.
- **Done when:** every flow in the approved design runs end to end on mock data.

### 6.5 Stakeholder validation

*Draft step 20.* The Business User and Developer review the prototype using realistic mock data and walk through the scenarios from Step 1.3.

- **Owner:** Business User and Developer.
- **Artifact:** Validation notes. Anything that changes an assertion goes back to Step 1.3 and marks dependent tests and evals stale.
- **Done when:** every scenario is accepted or has a recorded change request.

### 6.6 Full system maturation

*Draft step 21.* The Coding Agent turns the prototype into production-grade code: edge-case handling, error states, database migrations, logging and observability hooks, and developer documentation. Work lands in small increments, each as its own pull request.

- **Owner:** Coding Agent.
- **Artifact:** Production code, migrations, observability hooks and docs.
- **Done when:** the Phase 5 tests and evals pass locally within budget.

### 6.7 Independent agent review and increment sign-off

*New.* A Reviewer Agent, working in a separate context from the Coding Agent, reviews each increment against the spec, ADRs and project constitution and flags drift, unrequested changes and weakened tests. The Developer then approves or rejects the pull request.

- **Owner:** Reviewer Agent; Developer approves.
- **Artifact:** Review report, approved pull request and completed run ledger for the increment.
- **Done when:** the Developer approves and the increment links back to the assertions it implements.

## Phase 7: Verification

Phase 7 shifts testing from manual execution to automated, probabilistic evaluation and proves the product meets the spec. **Gate:** Business User and Developer sign off for production.

### 7.1 Agentic user and shadow testing

*Draft step 24.* The Coding Agent simulates user personas interacting with the application at scale to stress-test UI and UX edge cases. Where possible it also runs the new version in shadow mode against replayed or mirrored traffic without affecting real users.

- **Owner:** Coding Agent; Developer reviews.
- **Artifact:** Persona definitions, simulation transcripts and a defect list ranked by severity.
- **Done when:** every persona and flow has been exercised and all high-severity defects are fixed or accepted.

### 7.2 Security, performance and accessibility scans

*New.* Automated checks cover code and dependency vulnerabilities, the abuse cases from the threat model (including prompt injection), load and latency against the budgets, and accessibility.

- **Owner:** Coding Agent runs; Developer and security review.
- **Artifact:** Scan reports mapped to the threat model and non-functional requirements.
- **Done when:** no critical finding is open and every other finding has an owner and a decision.

### 7.3 Automated regression audit

*Draft step 25, first half.* The system runs the full test and evaluation suites and outputs performance curves, accuracy indexes and token spend analyses, compared with the previous release.

- **Owner:** System.
- **Artifact:** Evaluation results and trend report against the thresholds locked in Step 5.3.
- **Done when:** every threshold is met, or each miss is documented for the sign-off review.

### 7.4 Traceability and readiness report

*New.* The system compiles the evidence: a matrix from each assertion to its tests, evals, code and results; coverage gaps; stale artifacts; a summary of the agent run ledger; total cost against budget; and open risks.

- **Owner:** System generates; Developer checks.
- **Artifact:** Readiness report.
- **Done when:** the report shows no assertion without evidence and no stale artifact in the release scope.

### 7.5 Production sign-off

*Draft step 25, second half.* The Business User and Developer review the execution trajectories and the readiness report, then sign off for production deployment.

- **Owner:** Business User and Developer.
- **Artifact:** Release approval record, with named approvers and the evidence they reviewed.
- **Done when:** both approve. A failure here returns work to the earliest phase whose artifact caused it.

## Phase 8: Release and Operate

Phase 8 is new. The draft ends at production sign-off, but for AI features most failures (quality drift, cost growth, unexpected behavior) show up only after release. This phase ships safely, watches the result and feeds what it learns back into Phase 0 and Phase 1. **Gate:** Release Owner.

### 8.1 Rollout plan and staged release

*New.* Defines how the release reaches users: feature flags, a canary or percentage rollout, explicit rollback criteria and who may trigger a rollback.

- **Owner:** Release Owner; Coding Agent drafts the plan.
- **Artifact:** Rollout plan and rollback runbook.
- **Done when:** the Release Owner approves and the rollback path has been tested.

### 8.2 Monitoring and drift detection

*New.* Sets up dashboards and alerts for error rates, latency, cost per request, and output quality measured by running the evaluation suite on sampled production traffic. Also watches for data drift and for changes to upstream models or providers.

- **Owner:** Developer; Coding Agent configures.
- **Artifact:** Monitoring configuration with alert thresholds taken from the budgets and eval thresholds.
- **Done when:** every non-functional requirement has a live signal and an alert owner.

### 8.3 Incident handling

*New.* When an alert fires or a user reports a problem, the team follows a runbook: triage, mitigate or roll back, then write a postmortem. The incident record links to the assertion, ADR, test or eval that should have caught the problem.

- **Owner:** Release Owner and Developer; agent assists with diagnosis.
- **Artifact:** Incident record and postmortem.
- **Done when:** the cause is traced to an artifact and a corrective change is raised, such as a new golden-dataset case.

### 8.4 Retrospective and context update

*New.* After each release or on a schedule, the team compares outcomes with the expected value, reviews agent performance and cost, and updates Phase 0: glossary, constitution, Definition of Done templates, autonomy matrix and golden datasets.

- **Owner:** Tech Lead and Product Manager.
- **Artifact:** Retrospective record and versioned Phase 0 updates.
- **Done when:** each lesson is either applied to a foundation artifact or explicitly dropped.

### 8.5 Production feedback into new epics

*New.* Incidents, user feedback, drift alerts and cost overruns become draft epics with links to their evidence, and enter the workflow at Step 1.1.

- **Owner:** Product Manager; agent drafts from signals.
- **Artifact:** Draft epics linked to the production signals that produced them.
- **Done when:** each signal is triaged into a new epic, a change to an existing one, or a recorded decision to ignore it.

## Cross-cutting rules

These rules apply in every phase. They are what turn a list of steps into a system that stays consistent when work iterates.

### Traceability graph

Every artifact links to its parent and children: Epic, Story, Behavioral Assertion, Design and ADR, Test and Eval, Code, Release, Production signal, and from there a new Epic. Each agent run links to the step that triggered it. Two checks follow from this: no artifact becomes Approved without a parent link, and no assertion reaches production sign-off without test, eval and code evidence.

### Artifact lifecycle

Every artifact carries a version, an owner, an approver, timestamps and its links, plus one of six statuses. Nothing is rejected outright: work that is not approved is returned with feedback or parked, so no idea is lost.

| Status | Meaning | Who can change it |
| --- | --- | --- |
| Draft | Being written by the owner or the agent | Owner or agent |
| Proposed | Submitted for review at a gate | Approver (approve, return with feedback, or park) |
| Approved | Baseline that downstream work builds on | Approver only, through a new version |
| Stale | An upstream artifact changed; needs re-approval or confirmation that it is unaffected | Owner, then approver |
| Superseded | Replaced by a newer version. Only a record is kept (status, version and links such as supersedes) that points to the Git commit holding the old text; the old text is not copied | Nobody |
| Parked | Set aside for future consideration; kept and never deleted | Approver parks; owner reactivates to draft |

**History without duplication.** Git already keeps every past version of an artifact's text, so the workflow never copies an old version into a second file. It records only what Git does not: approvals (`approvals/`), agent runs (`runs/`), each artifact's version and status, and its links. A superseded version is found through Git:

- The pointer is a commit on `main`. Branch commits are not used, because a squash merge discards them.
- The approval that approved a version (`approves: FND-001@4`) is merged in the same squash commit as that version, so that commit is the pointer: `git log --diff-filter=A --format=%H -- approvals/<approval file>` finds it.
- `git show <commit>:<path>` prints the old text, and GitHub shows it at `/blob/<commit>/<path>`. `git log --follow -- <path>` lists every version, including across renames.

### Sprints move through the phases together

A sprint's scope (Step 2.4) moves through Phases 1 to 7 as one unit, so every artifact in the sprint is in the same phase. Two artifacts are in different phases only when they belong to different sprints. Phase 0 is not part of any sprint.

- **Advancing.** The sprint moves to the next phase only when every artifact of its current phase is approved. Nobody sets the phase by hand: it is the earliest phase that still has an artifact in the sprint that is not approved.
- **Parking.** A parked artifact leaves the sprint and goes back to the backlog for a future sprint. Work in the sprint that depends on it is parked with it, or the scope is agreed again in Step 2.4.
- **Revisiting.** When a later phase needs an artifact of an earlier phase added or changed, for example an open question found during Build, the whole sprint returns to the earliest phase the change touches. Before the change is saved, its owner sees the impact preview: what becomes stale and which phase the sprint returns to (ST-013). The sprint then moves forward again, one phase at a time, as each artifact is approved or confirmed unaffected.

### Re-entry triggers

Because the flow is iterative, each change has defined effects. The system marks affected artifacts Stale automatically, and a Stale artifact in the release scope blocks sign-off.

| Change | Marks stale | Reopens at |
| --- | --- | --- |
| Behavioral Assertion added or changed | Tests, evals, designs and ADRs that cite it; code that implements it | 1.3, then 1.4 and 5.1 |
| Non-functional requirement or budget changed | Feasibility scores, ADR budgets, eval thresholds, alert thresholds | 1.5, 2.2, 4.5 |
| Design changed after sign-off | Prototype, UI tests, affected evals | 3.4, 6.4 |
| ADR returned or superseded | Contracts, tests and code built on it | 4.1 or 4.4 |
| Spike or eval misses its kill criterion or threshold | The idea or ADR that depends on it | 2.3 or 4.1 |
| Incident or drift alert | Golden datasets, possibly assertions | 5.2, or 8.5 then 1.1 |
| Phase 0 policy or standard changed | In-flight artifacts that cite it | The affected step |

### Autonomy dial

Step 0.3 gives each step one of three levels: agent drafts only, agent acts with approval, or agent acts autonomously within budget. Start conservatively, with the agent drafting and humans approving every gate, and loosen a step only when retrospective data shows low rework. Some actions are never autonomous: approving the agent's own work, weakening a test or threshold, signing off for production, and changing security policy.

### Separation of duties

The agent that builds does not grade or approve its own work. Tests and evals come from the spec (Phase 5), review comes from an independent Reviewer Agent (Step 6.7), and approval comes from a named human.

### Budgets as constraints

Token, API and compute budgets are set per epic, per step and in production (Step 0.4). Before running, an agent checks planned work against the budget. An overrun pauses the step and notifies its owner rather than continuing silently.

### Gates and approval groups

A gate is approved by a group, not by an individual. Each organization defines the group for every gate (one person or more) and its approval quorum, either a fixed number greater than zero or a percentage of the group.

- The roles named in each phase, such as Developer or Business User, are default groups that an organization maps to real people. Where a gate involves several roles, the organization chooses whether the quorum is counted per role or overall.
- A group of one with a quorum of one behaves like a single named approver.
- Groups and quorums are configured in Step 0.3, and each approval records who approved and against which quorum.
- The agent that produced an artifact is never a member of the group that approves it.

## Fast lanes

A bug fix or small change should not need all 46 steps. Each lane below is defined in Phase 0 as a Definition of Done template (Step 0.5), names the steps it uses, and records every step it skips, so a shortcut is a visible decision instead of an ad-hoc one.

| Lane | Use when | Steps used | Steps skipped | Gate |
| --- | --- | --- | --- | --- |
| Hotfix | A production defect with clear expected behavior | Link or add the assertion (1.3), failing regression test first (5.1), fix (6.6), review (6.7), regression audit (7.3), staged release (8.1), incident record (8.3) | Phases 2, 3 and 4 unless an ADR is affected | Developer and Release Owner |
| Small change | Low-risk copy, configuration or minor behavior change | Update assertion (1.3), tests (5.1), build (6.6), review (6.7), regression audit (7.3), release (8.1) | Phases 2, 3 and 4 | Developer |
| Model or prompt change | A new model version or changed prompt, with no change to requirements | Eval run (5.2, 7.3), security scan (7.2), staged release (8.1), monitoring (8.2) | Phases 1 to 4 and 6.1 to 6.5 | Developer |
| Tech debt or refactor | Internal restructuring with no change in behavior | Architecture and ADR (4.1, 4.4), characterization tests (5.1), build (6.6), review (6.7), regression audit (7.3) | Phases 1 to 3 | Developer |
| Spike | A question to answer, nothing to ship | Ideation, feasibility, spike (2.1 to 2.3) | Phases 3 to 8 | Developer |

Two rules keep lanes safe. A skip that is not in the lane definition needs Tech Lead approval. And a lane escalates to the full workflow as soon as it uncovers a changed assertion or a new architecture decision.

## Where issue trackers fall short

A tracker such as Jira was designed around a ticket moving through statuses. This workflow needs a graph of living artifacts with lineage, gates and agent activity, which sets the requirements for the new solution.

| Capability | Typical issue tracker | What this workflow needs |
| --- | --- | --- |
| Unit of work | Ticket with a status | Graph of versioned artifacts, each linked to its parent and children |
| Specification | Free-text description | Structured Behavioral Assertions (Given/When/Then) with stable IDs |
| Agent activity | Not represented | Runs, prompts, tool calls, token cost and confidence as first-class records |
| Approvals | A field change on a ticket | Gated reviews with a named approver and the evidence they saw |
| Tests and evals | External tools, linked by hand | Part of the spec, linked to assertions, blocking sign-off when failing |
| Change impact | Found by asking people | Automatic Stale marking from the re-entry rules |
| Decisions | Wiki pages or comments | Machine-readable ADRs with status, alternatives and reversibility |
| Cost control | Not tracked | Budgets per epic, step and production, checked before agents run |
| Autonomy | Not applicable | Autonomy level per phase, with step overrides; auditable and adjustable |
| Production feedback | Separate monitoring tool and manual tickets | Signals that create linked draft epics |

### First-class objects for a data model

Foundation artifact, Epic, Story, Behavioral Assertion, Design, ADR, Test or Eval case, Increment (pull request), Agent Run, Release, Production Signal, Gate, Approval Group, Quorum Policy, Approval, Feedback, Budget, Autonomy Policy, and Fast Lane definition. For the domain-neutral core, add Workflow definition, Step, Connector and Run. Links between them carry a type (derives from, verifies, implements, supersedes, caused by, governed by) so impact analysis is a graph query. Governed by lets a change to a foundation artifact mark the work that cites it stale.

## Domain-neutral core

The product is not limited to software. The core knows only artifacts, links, statuses, gates and steps; a workflow definition supplies everything domain-specific. This document is workflow template one: software engineering.

- **Workflow definition.** A versioned template that declares its artifact types, link types, allowed link pairs, root types and steps. A run is pinned to the definition version it started on.
- **Step contract.** Each step has named, typed input slots and output slots, a connector, acceptance checks and a review gate.
- **Connector.** An adapter that sends a step's inputs to a model, an agent or a person and ingests the outputs. Connectors are also how SpecGait works with any language or test framework: a connector runs a project's own tooling and reports results in a standard format (for example JUnit XML), so the core never depends on a project's stack.
- **Acceptance checks** (schemas, evals, thresholds) run on an output before human review.
- **Review outcomes** are approve, return with feedback, or park, with feedback attached to one output version. There is no reject: no idea is lost.

The artifact graph and gates stay the differentiator. The abstraction is tested by expressing one non-software workflow in the same step contract (open question below).

## Repository conventions

The manual, file-based version of this workflow runs in the `specgait` repository. The rules are in FND-001; in short:

- One Markdown file per artifact, with a front-matter header (`id`, `type`, `title`, `version`, `status`, `owner` and link fields). Folders stay flat; links, not folders, carry relationships. Files are created as work happens, not as placeholders.
- IDs are zero-padded to three digits, and every type is numbered on its own (`EP-001`, `ST-042`, `BA-317`, `ADR-001`). An ID never changes, even when its artifact moves to another parent, and is never reused. Each type has its own folder; only the epic file sits in `epics/ep-NNN/`. The former nested IDs (such as `ST-001-002`) are listed in `docs/id-map.md`.
- A status changes only in a pull request, and each approval is a file in `approvals/` (APR prefix). Each agent run is a file in `runs/` (RUN prefix). Both follow the formats in `templates/` and are append-only.
- Merging a pull request is the approver's decision. The Coding Agent opens each pull request with the approval file and the new statuses already in it, so the approver only reviews and clicks merge; the record takes effect only on merge, with the merge time as its timestamp. To return or park instead, the approver comments on the pull request. The Coding Agent handles branches, commits and pull requests, one at a time from the latest `main`. Until the tool exists, approval files are kept in `approvals/`.
- A branch is deleted as soon as its pull request merges (the repository deletes head branches automatically). Only `main` and branches with open pull requests remain. After a merge, `git fetch --prune` removes the local copies (lesson L-005).
- The tool itself is built in TypeScript on Node.js LTS, with pnpm and Vitest (FND-001).

## Open questions and next steps

These decisions are open. Recommendations are not yet confirmed.

| # | Question | Recommendation |
| --- | --- | --- |
| 1 | Is the product an executor or a system of record? | A system of record with thin orchestration: send inputs, receive outputs, track everything |
| 2 | Which non-software workflow tests the generalization? | Pick one early (research report, contract review or grant proposal) and express it in the step contract |
| 3 | EP-001 open questions OQ-1 to OQ-7 | Approve or change the proposed defaults in Step 1.4 of EP-001 |
| 4 | Do `releases/` and `feedback/` get top-level folders? | Add `feedback/`, so review comments are kept with an outcome and a link to the exact version |
| 5 | License, contribution and governance model | Apache-2.0 or MIT for code, CC BY 4.0 for docs; DCO; a `GOVERNANCE.md` that reuses approval groups (check legal points with a lawyer) |
| 6 | Do artifacts stay as files or move to a database? | The file format is the baseline any other idea must beat in Phase 2 |
| 7 | Performance targets NFR-3 and NFR-4 in EP-001 | Confirm or change with a Phase 2 spike |

One topic is deliberately deferred.

- **Regulated-domain extensions** (validation records, immutable audit trails, retention rules) are out of scope for now. The core design already keeps versioned artifacts and a recorded approval history, so these can be added later as extra requirements in the Definition of Done templates without reworking the workflow.

### Suggested next steps

1. Pass the Phase 0 gate: FND-001 to FND-005 approved in one pull request and tagged `foundation-v0.1`.
2. Run Phase 1 on EP-001 (minimal artifact graph), the first epic of SpecGait's own build, with every gate manual.
3. Draft the step contract and express engineering Phase 1 and one non-software workflow in it.
4. Decide executor versus system of record, then plan the later epics: workflow definition, connector contract, review and feedback capture, runs and data flow.
5. Measure rework and escaped defects per step, then use the data to raise autonomy levels where it is safe.

## Change log

| Date | Change |
| --- | --- |
| Oct 21, 2026 | First version: 9 phases, 46 steps, from the 25-step draft |
| Nov 2026 | Gates approved by groups with quorums; Phase 5 at sprint level; Phase 0 may have several owners; regulated domains deferred |
| Dec 7, 2026 | Moved into the repository as the single workflow description. Added the domain-neutral core, repository conventions, the sixth link type (governed by) and the open questions. Aligned Step 0.3 (autonomy per phase with step overrides) and Step 0.5 (six lane templates) with FND-003 and FND-005. Linked the epic and sprint Definitions of Done. Replaced the overview image with a Mermaid diagram |
| Dec 7, 2026 | Approval files are added by the approver as the last commit before a squash merge |
| Dec 7, 2026 | ID prefixes added for ideas (IDEA), spike reports (SPK) and sprint scopes (SPR); spikes keep their code and results in `spikes/` (FND-001 version 2) |
| Dec 11, 2026 | Merging a pull request is the approval; the Coding Agent prepares approval files and handles all git work (lesson L-001 in `docs/lessons.md`) |
| Dec 11, 2026 | Step 4.1 names who reads or writes the decided formats, and the owner chooses before ADRs are written (lessons L-002, L-003). Phase 4 adds `schemas/`, `workflow/` and `packages/` (FND-001 version 4) |
| Dec 11, 2026 | Step 4.5 contracts are written for reviewers to read, one line per field, with machine formats generated (lesson L-004) |
| Dec 11, 2026 | Branches are deleted when their pull request merges (lesson L-005) |
| Dec 21, 2026 | Every artifact type is numbered on its own, and each type has its own folder; stories and assertions renumbered, with the map in `docs/id-map.md` (EP-004, FND-001 version 7) |
| Dec 17, 2026 | A superseded version keeps only a record that points to the Git commit holding its text; old text is never copied into a second file |
| Dec 21, 2026 | A sprint moves through the phases as one unit: it advances only when every artifact of its phase is approved, parked artifacts return to the backlog, and a change to an earlier phase sends the whole sprint back to that phase (lesson L-007) |
