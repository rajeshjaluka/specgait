---
id: ADR-006
type: adr
title: A small git reader, implemented by running the git command
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [OQ-023, SPK-002, DS-008]
governed_by: [FND-001, FND-004]
drivers: [NFR-013, NFR-014, NFR-015, BA-003-001-003, BA-003-001-004, BA-003-001-005, BA-003-005-001]
decision: the library calls a narrow GitReader interface; its only implementation runs the git command with machine-readable output
alternatives: [isomorphic-git, simple-git, native bindings (nodegit, es-git), host APIs]
reversibility: easy
---

# ADR-006 A small git reader, implemented by running the git command

## Context

The branch report, `sync` and the size check need git. SPK-002 measured squash-merge detection with `git cherry`: 37 of 37 squash-merged pull requests found, 44 branches in 0.7 s. Users will mostly work in a browser through the team's shared server (NFR-012), and developers through the command line. The owner chose options 1 and 6 of OQ-023.

## Decision

- `packages/core` defines a `GitReader` interface with only what EP-003 needs: `defaultBranch()`, `remoteBranches()`, `mergedInto(branch, base)` (ancestor, squash or rebase, as SPK-002), `branchAuthors(branch)`, `changedLines(base, head)` (per-file added and removed lines), `checkAttr(paths, "linguist-generated")`, and `syncDefault()`.
- The only implementation, `GitCli`, runs `git` with `child_process.execFile` (never a shell): arguments as an array, every ref name after `--` where git allows it, refs checked against `git check-ref-format`, `LC_ALL=C`, machine-readable output (`--numstat -z`, `--format` with fixed fields).
- Minimum git version 2.34 (released Nov 2021); `GitCli` checks `git --version` once and refuses with `git_too_old`.
- Only `GitCli` runs git; nothing else in the code calls `git` (same boundary rule as ADR-004).
- No credentials are read or stored (NFR-013): fetch and push use the user's own git setup.
- A later `HostAdapter` interface (OQ-018) sits beside `GitReader`; it is not part of EP-003.
- EP-002's Phase 4 must cover the shared server running git for many users: one clone per team and one write at a time.

## Alternatives considered

- **isomorphic-git.** No `git cherry`, so squash detection would be rebuilt and re-measured; needs a dependency ADR; in a browser every clone would go through a proxy that sees the user's token.
- **simple-git.** Still runs git; a dependency to save a little parsing.
- **Native bindings.** Compiled per operating system; fragile installs; same `git cherry` gap.
- **Host APIs.** Per-host adapters and tokens, against NFR-013 and NFR-015; kept for OQ-018's later host support.

## Consequences

- No new dependency.
- Tests run against real temporary git repositories, as SPK-002 did.

## Reversibility

Easy. Another engine is a second `GitReader` implementation.
