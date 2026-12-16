---
id: DS-009
type: design
title: EP-003 architecture baseline
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [DS-008, OQ-022, OQ-023, OQ-024, OQ-025]
governed_by: [FND-001, FND-004]
---

# DS-009 EP-003 architecture baseline (Phase 4)

## Options and decisions (Steps 4.1 and 4.3)

The options, with pros and cons, are in the open questions; the owner chose on Dec 15, 2026 (APR-032).

| Question | Owner's choice | Record |
| --- | --- | --- |
| OQ-022 Where team settings and their history live | Option 1: the workflow definition becomes a versioned artifact | ADR-005 |
| OQ-023 How SpecGait talks to git | Options 1 and 6: the `git` command behind a small git reader | ADR-006 |
| OQ-024 How a stack of increments is stored | Option 3: a `follows` link; part numbers worked out | ADR-007 |
| OQ-025 Issues affecting artifacts with different gates | Option 4 (split automatically) and option D (fixed now, built to become a setting) | ADR-007 |

**Simpler non-AI baseline (Step 4.1).** EP-003 makes no model calls; every option is already the non-AI baseline.

## Topology (Step 4.4)

```mermaid
flowchart LR
  CLI[specgait CLI] --> Core[packages/core]
  Server[EP-002 shared server, later] -.-> Core
  Core --> Storage[Storage module: artifact folders, ADR-004]
  Core --> Git[GitReader: GitCli runs git, ADR-006]
  Core --> Policy[Issue policy module, ADR-007]
  Storage --> WF[WF-001 workflow definition and settings, ADR-005]
  Git --> Repo[(Local clone)]
  Repo -.->|fetch and push with the user's own git setup| Host[(GitHub, GitLab, Bitbucket)]
  Host -.->|HostAdapter, OQ-018, later| Core
```

## Threats and risks (Step 4.2)

New threats from EP-003, added to the DS-004 register when Phase 5 writes their tests:

| ID | Threat | Mitigation |
| --- | --- | --- |
| T-12 | A branch name or path crafted to inject a command or option, such as `--upload-pack=...` or `; rm -rf` | `execFile` with argument arrays, never a shell; names after `--`; `git check-ref-format` before use (ADR-006) |
| T-13 | An agent deletes branches, or a person deletes someone else's unmerged work | `agent_cannot_delete` when `SPECGAIT_AGENT` is set; only branches the report offers; author or developer-group member only; nothing deleted if any name is refused (DS-008 §3) |
| T-14 | Settings weakened to hide oversized pull requests (a huge budget, or `exclude: ["**"]`) | Settings change only through a new WF version at the tech-lead gate (ADR-005); the size report always lists what was excluded (BA-003-005-001) |
| T-15 | An issue routed to a weaker gate than the artifact it changes | The gate comes from the `affects` targets at vote time; one gate per issue; "the strictest gate decides" is never offered (ADR-007) |
| T-16 | A git credential written into an artifact, a prompt or a log | No credentials read or stored (NFR-013); git output is not copied into history; the Sprint 001 secret check in `specgait check` covers new files |

Risk R-7 is covered by T-13 and SPK-002; R-9 stays as recorded, with a `HostAdapter` beside the git reader planned for OQ-018 (ADR-006); R-10 is covered by T-14.

## Contracts and budgets (Step 4.5)

DS-005 version 4 (schemas and budgets) and DS-008 version 2 (commands).

## Gate (Step 4.6)

The developer group approves this baseline (APR-034). BA-003-007-001 version 2 also needs the business-user group (APR-033), and IDEA-006 version 3 and DS-008 version 2 need the business-and-developer group (APR-033 and APR-034, one per role).
