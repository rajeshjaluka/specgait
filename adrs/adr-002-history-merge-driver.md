---
id: ADR-002
type: adr
title: One history file per artifact, merged by a git merge driver
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-003]
governed_by: [FND-001]
drivers: [NFR-001, NFR-002, DS-002]
decision: keep one history.jsonl per artifact; a SpecGait git merge driver merges parallel appends and records a merged entry
alternatives: [one file per history entry, one open branch per artifact]
reversibility: medium
---

# ADR-002 One history file per artifact, merged by a git merge driver

## Context

Every change is a pull request on its own branch. When two open branches both append to the same artifact's `history.jsonl`, git sees two different lines added at the same place and reports a conflict, and the hash chain forks: both new entries point at the same previous entry. Stale propagation alone can append to thousands of artifacts in one change (SPK-001).

## Decision

Keep the DS-002 format: one `history.jsonl` per artifact. Add a git merge driver:

1. The repository's `.gitattributes` says `**/history.jsonl merge=specgait-history`.
2. `specgait init` (or `specgait setup-git`) registers the driver in the local git config: `git config merge.specgait-history.driver "specgait merge-history %O %A %B"`. Git never runs a driver from repository content alone, so cloning a repository cannot run code.
3. `specgait merge-history <base> <ours> <theirs>` finds the shared prefix, keeps every entry from both sides unchanged, and writes: the shared prefix, our new entries, their new entries, then a `merged` entry. The `merged` entry records `parents` (the hashes of the last entry on each side) and `fork` (the hash of the last shared entry). The first of their entries keeps its original `prev`, which points at the fork; `specgait check` accepts that only when a `merged` entry closes the segment.
4. Before writing, the driver replays the merged history. If the result breaks a rule (for example, both sides approved different versions, or one side edited a version the other approved), the driver exits non-zero and git leaves the conflict for a person or the Coding Agent.
5. GitHub's merge button does not run custom drivers. When GitHub reports a conflict, the Coding Agent merges `main` into the branch locally, where the driver runs, and pushes.

## Alternatives considered

- **One file per history entry.** Git never conflicts, but 10,000 artifacts would mean 50,000 to 200,000 small files. The owner preferred one history file per artifact (DS-003, decision 2).
- **One open branch per artifact.** No conflicts, but work is blocked instead, and it needs knowledge of other branches, which works poorly offline.

## Consequences

- Each artifact's history stays in one readable file (NFR-001).
- Tamper evidence is kept: no existing line is ever rewritten, and the `merged` entry names both parents (NFR-002).
- DS-002 version 3 adds the `merged` action and the `merge-history` command.
- People who merge locally without running `specgait init` get a plain git conflict. `specgait check` and CI catch a hand-resolved file that breaks the chain.

## Reversibility

Medium. Moving to one file per entry later is a mechanical migration of existing histories.
