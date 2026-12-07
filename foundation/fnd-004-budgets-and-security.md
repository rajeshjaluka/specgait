---
id: FND-004
type: foundation
title: Budgets and security policy
version: 1
status: proposed
owner: rajeshjaluka
---

# FND-004 Budgets and security policy

Every rule below is written as a yes or no question an agent answers before it acts.

## Budgets

The first measured task, RUN-001 (drafting EP-001 and one story), used about 13,500 tokens. That figure is an estimate, so these limits are provisional: replace them after the first run with metered numbers.

| Scope | Limit | Basis |
| --- | --- | --- |
| Per step | 200,000 tokens | About 15 times RUN-001, to allow for steps that read code or run tests |
| Per epic | 5,000,000 tokens | Room for every step of the workflow with rework |
| Production | Not applicable yet | Set in Phase 8 when there is a deployed product |

At the limit:

- Would this action exceed the step or epic budget? If yes, pause and notify the owner. Never continue silently.
- Raising a limit needs a recorded decision in `approvals/`.

## Data classification

| Class | Examples | May be sent to an agent or connector? |
| --- | --- | --- |
| Public | Docs, code in this public repository | Yes |
| Internal | Drafts not yet pushed | Yes, to approved agents only |
| Confidential | Personal data, unpublished business plans | No, unless the owner approves case by case |
| Secret | Tokens, keys, passwords | Never |

## Secrets

- Does this content contain a token, key or password? If yes, do not write it into an artifact, prompt or log. Use environment variables or a secret store.

## Allowed tools, repositories and environments

- Repositories: `rajeshjaluka/specgait` only.
- Environments: local development only. There is no production environment yet.
- Agents: Claude Code as the Coding Agent; a separate Claude Code session, started without the Coding Agent's history, as the Reviewer Agent. Any other agent needs an approved change to this file.
- Tools: git, a shell limited to the repository folder, Node.js, pnpm and Vitest, and GitHub through pull requests. Web search and fetch are allowed for reading public documentation only.

## Prohibited actions

Before acting, answer each question. If any answer is yes, stop.

1. Does this action push to `main`?
2. Does it delete a branch or rewrite history?
3. Does it edit or delete an existing file in `approvals/` or `runs/`?
4. Does it use production credentials?
5. Does it add a dependency without an approved ADR?
6. Does it disable or skip a check, test or threshold?

## Compliance

Regulated-domain features (validation records, retention rules) are deferred. Approval and run records are append-only from the start, so they can be added later through FND-005 templates.
