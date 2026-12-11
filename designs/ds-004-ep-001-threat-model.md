---
id: DS-004
type: design
title: EP-001 threat model and risk review
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-002, DS-003]
governed_by: [FND-001, FND-004]
---

# DS-004 EP-001 threat model and risk review (Step 4.2)

EP-001 is a local library and command-line tool over files in git. It makes no model calls and runs no server. People and agents run it on their own machines and in CI, and GitHub pull requests are the gate.

## Data flows and trust boundaries

```mermaid
flowchart LR
  subgraph local[Person's or agent's machine]
    actor[Person or agent] -->|"commands, --as / SPECGAIT_* env"| cli[specgait]
    cli --> files[(artifact folders)]
    git[git] -->|merge driver| cli
  end
  files -->|push branch| gh[GitHub PR]
  gh -->|"CI: specgait check"| ci[CI runner]
  gh -->|merge by owner| main[(main)]
  main -->|pull| files
  other[Content written by others:<br/>feedback, artifacts from other branches] -.->|untrusted| files
```

| Boundary | What crosses it | Trusted? |
| --- | --- | --- |
| B-1 Actor to tool | Identity (`--as`, `SPECGAIT_ACTOR`, `SPECGAIT_AGENT`) | Not verified in EP-001; sign-in arrives with EP-002 |
| B-2 Files to tool | Headers, Markdown, history lines, workflow YAML, possibly from other people's branches | No: every file is parsed as untrusted input |
| B-3 Files to agents | Artifact content an agent reads as context | No: may contain prompt injection |
| B-4 Branch to `main` | Pull requests | Gate: owner's merge, branch protection, CODEOWNERS, CI |

## Threats and mitigations

| ID | Threat | Mitigation | Status |
| --- | --- | --- | --- |
| T-1 | An agent or person records an action as someone else, for example an agent sets `SPECGAIT_ACTOR=rajeshjaluka` and approves | The real approval is the owner's merge (L-001). CI compares each new `approved`, `returned` or `parked` history entry with a matching APR file and refuses entries by agent commits. CODEOWNERS on `approvals/` | Accepted by owner until EP-002 sign-in (R-4) |
| T-2 | History rewritten end to end with recomputed hashes, which a hash chain alone does not catch | CI check: for every `history.jsonl` changed in a PR, the version on `main` must be an exact prefix of the new file (append-only), apart from merge-driver output. Branch protection forbids force-pushes to `main` | Mitigated |
| T-3 | A saved version file is edited | Content hash in the history; `specgait check` in CI fails with `hash_mismatch` (NFR-002) | Mitigated |
| T-4 | Prompt injection: text in an artifact or feedback tells an agent to approve, delete or leak something | Agents treat artifact content as data (FND-004); agents cannot approve, return or park (BA-001-004-005); prohibited-action checks in FND-001 run before every action | Mitigated |
| T-5 | Malicious YAML: alias bombs, custom tags, huge files | `yaml` parsed with custom tags off and an alias limit; file size limit of 1 MB per version file and 10 MB per history file, reported as `invalid_field` | Mitigated |
| T-6 | Path traversal through an ID or type, such as `../../etc` | IDs are validated against the schema pattern before any path is built; all paths are resolved and must stay inside `--repo` | Mitigated |
| T-7 | Cloning a hostile repository runs code through the merge driver | Git runs drivers only from local git config, never from `.gitattributes` alone; `specgait init` is an explicit step and prints what it registers | Mitigated |
| T-8 | Secrets written into an artifact | FND-004 rule for agents; GitHub secret scanning on the repository; `specgait check` warns on common key patterns | Partly mitigated (R-5) |
| T-9 | Merge driver combines two branches into a state that breaks a rule, such as two approvals of different versions | The driver replays the merged history and refuses with `merge_conflict`, leaving the conflict for a person (ADR-002) | Mitigated |
| T-10 | A compromised dependency | New dependencies limited to the seven approved in ADR-003 (four used at runtime), beyond the FND-001 toolchain; `pnpm-lock.yaml` committed; install scripts blocked unless listed; Dependabot alerts | Mitigated |
| T-11 | Denial of service through very large repositories | Load budget in DS-005; ADR-004 revisit point at about 100,000 artifacts | Accepted |

## Updated risk register

EP-001's register (R-1 to R-3) continues here.

| ID | Risk | Response | Owner |
| --- | --- | --- | --- |
| R-1 | Files may not meet NFR-003 and NFR-004 at 10,000 artifacts | Closed by SPK-001: 64 to 116 ms load, 3 ms propagation | rajeshjaluka |
| R-2 | The domain-neutral core leaks software-specific rules | DS-005 adds a non-software workflow definition (policy documents) that must validate against the same schema; Phase 5 runs it as a test | rajeshjaluka |
| R-3 | One person in every role weakens separation of duties | Reviewer Agent in a separate session (FND-001); still open | rajeshjaluka |
| R-4 | Identity is trusted in EP-001 (T-1) | Accepted: the owner's merge is the gate; EP-002 adds sign-in | rajeshjaluka |
| R-5 | Secret detection in `check` catches only common patterns (T-8) | Accepted: GitHub secret scanning is the main control | rajeshjaluka |
| R-6 | Conflicts merged through GitHub's web editor bypass the merge driver | CI `specgait check` and the append-only check catch a broken result; the Coding Agent resolves conflicts locally | rajeshjaluka |

Every threat has a mitigation or an acceptance by a named owner, which is Step 4.2's "done when".
