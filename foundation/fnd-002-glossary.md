---
id: FND-002
type: foundation
title: Domain glossary
version: 2
status: proposed
owner: rajeshjaluka
---

# FND-002 Domain glossary

Every term used in an epic, story or assertion must have a row here. Add a source to any term someone could dispute.

## Core terms

| Term | Definition |
| --- | --- |
| Artifact | Any versioned item with an owner that the workflow produces, such as a story, assertion, ADR or test |
| Epic | A broad business problem; the root of a trace chain |
| Story | A slice of an epic that targets one specific constraint |
| Behavioral Assertion | A testable statement of behavior in Given/When/Then form; states what must be true |
| Problem Context Graph | The map of domain entities and relationships for an epic |
| Link | A typed relationship between two artifacts: derives from, verifies, implements, supersedes, caused by, or governed by |
| Status | One of draft, proposed, approved, stale, superseded or parked |
| Parked | Set aside for future consideration; kept, never deleted, and can be reactivated to draft. Nothing is rejected outright |
| Stale | An approved artifact whose upstream artifact has since changed; it needs re-approval or a confirmation that it is unaffected |
| Superseded | Replaced by a newer approved version and kept for history |
| Gate | A point where an approval group must approve before work moves on |
| Approval group | The people, one or more, who may approve a gate. An agent is never a member |
| Quorum | The number or percentage of an approval group that must approve, counted overall or per role |
| ADR | Architecture Decision Record: a decision with its context, alternatives, consequences and reversibility |
| Eval case | A concrete check with inputs, expected results and a pass threshold. One assertion usually has several; one eval may cover several assertions |
| Agent run | One recorded execution by an agent: prompt, tool calls, outputs and cost |
| Autonomy level | Draft only, act with approval, or act autonomously within budget |
| Fast lane | A lighter path for small work that records which steps it skips |
| Sprint scope | The epics, stories and scenarios chosen in Step 2.4 (Scoring and sprint alignment) |
| Definition of Done | The checklist of artifacts, tests, reviews and sign-offs required before work counts as done, taken from a template in FND-005 |

## Domain-neutral terms

| Term | Definition |
| --- | --- |
| Workflow definition | A versioned template that lists steps, their slots, connectors, checks and reviewers, and declares the artifact types and link types it uses |
| Step | One unit of a workflow, with named input slots, output slots, a connector, acceptance checks and reviewers |
| Input slot | A named, typed input that a step accepts, such as context, goal or requirements |
| Output slot | A named, typed output that a step must produce, such as a document, text or metrics |
| Connector | An adapter that sends a step's inputs to a target (a model, an agent or a person) and ingests its outputs |
| Acceptance check | An automated check on an output, such as a schema, eval or threshold, that runs before human review |
| Feedback | A reviewer's text or document attached to one output version, with an outcome of approve, return with feedback, or park |
| Run | One execution of a workflow definition, pinned to the definition version it started on |

## Terms used in EP-001

| Term | Definition |
| --- | --- |
| Version | One immutable snapshot of an artifact's content. Status and approvals belong to a version, not to the artifact |
| Baseline | The approved version of an artifact that downstream work builds on |
| Actor | A user or an agent that performs an action; every event records one |
| Event | An append-only record of one action: actor, timestamp, action, and the artifact or version affected |
| Content hash | A hash of a version's content, stored when saved and checked on every read |
| Root type | An artifact type allowed to exist without a parent link, declared in the workflow definition. In the software template: epics and foundation artifacts |
| Allowed link pair | A source and target artifact type that a link type may connect, declared in the workflow definition |
| Confirmation | An approval group's decision that a stale version is unaffected by the upstream change; it returns the version to approved with no new content |
| Impact preview | A list of the artifacts a proposed change would mark stale, produced without changing anything |
| Trace | The chain of links from an artifact up to its roots (upstream) or down to everything that depends on it (downstream) |
| Coverage report | For each assertion in scope, the tests or evals that verify it and the increments that implement it, with gaps marked |
| Readiness report | Lists stale artifacts, unapproved artifacts and assertions with no verifying test or eval; ready only when all three are empty |
| Increment | One reviewable change to the product, usually a pull request, linked to the assertions it implements |
| Coding Agent | The agent that drafts specs, designs, code, tests and evals within its autonomy level |
| Reviewer Agent | An independent agent that reviews the Coding Agent's work without having seen how it was produced |
| Run ledger | The collection of run records for a step, increment or epic: prompts, tool calls, outputs and cost |
| Approval record | A file in `approvals/` recording who approved which version at which gate, under which quorum |
