---
id: IDEA-015
type: idea
title: Keep one content file per artifact and read old versions from Git
version: 1
status: draft
owner: rajeshjaluka
derives_from: [EP-001]
---

# IDEA-015 Keep one content file per artifact and read old versions from Git

## Why

On Dec 17, 2026 the owner decided that a superseded version keeps only a record pointing to the Git commit that holds its text, not a second copy (`docs/workflow.md`, Artifact lifecycle). The workflow doc follows this. The tool does not yet: under DS-001 Option B and DS-002, `save` writes every version as its own `vN.md` file, so a folder holds the full text of every past version that Git already keeps. The owner chose to record the tool change here and take it through Phase 2 and Phase 3 like any other design change, rather than change the approved EP-001 design directly.

## Approach (Step 2.1, to be worked out)

- Each artifact folder keeps one content file with the latest version. `history.jsonl` is unchanged in role: each `saved` entry keeps the version number and content hash, and gains a pointer to where Git holds that text.
- `specgait show <ID> --version N` reads an old version through the `GitReader` (ADR-006), for example `git show <commit>:<path>`.
- `specgait check` verifies an old version's hash by reading it from Git, so the tamper evidence that DS-001 chose Option B for is kept.

## Questions for Phase 2

- **Which pointer.** A commit on the default branch survives a squash merge; a branch commit does not. A Git blob id is known at `save` time, but a version saved and replaced on the same branch before the merge never reaches the default branch, so its text would be lost.
- **Reading without the tool** (NFR-001). Today a person can open `v2.md`; after this change they need Git or the host's file view at a commit.
- **Migration.** Existing folders with `vN.md` files, and the test fixtures that use them.
- **Which artifacts.** Whether every superseded version needs its text kept, or only approved ones.

## Feasibility scorecard (Step 2.2)

Not scored yet.
