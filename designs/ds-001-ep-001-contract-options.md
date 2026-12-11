---
id: DS-001
type: design
title: EP-001 interface contract options
version: 2
status: approved
owner: rajeshjaluka
derives_from: [EP-001]
governed_by: [FND-001, FND-002]
---

# DS-001 EP-001 interface contract options

EP-001 has no screens, so Phase 3 uses the non-UI variant: low-fidelity contract sketches (Step 3.1), a down-selection (Step 3.3), and a full contract in DS-002 (Step 3.4). IDEA-001 fixes the shape: a TypeScript library with a command-line tool over Markdown files in git.

The one choice that changes the contract is **where versions and history live**. This is version 2: the owner reviewed version 1 and chose Option B.

## Option A: latest version in the file, history at the end of the file

One file per artifact, as today. The header holds the current version. Every action on the artifact (created, saved, linked, submitted, approved, returned, parked, marked stale) is appended to a `## History` section at the end of the same file. Earlier versions' content is read from git, at the commit that saved them.

```
specgait new story "Create and version artifacts" --parent EP-001
specgait save ST-001-001            # after editing the file
specgait submit ST-001-001
specgait approve ST-001-001 --role business-user
specgait show ST-001-001@1          # earlier version, read from git
```

- Pull request diffs show exactly what changed in a version.
- Matches the owner's decision that an artifact carries its own history (EP-002 OQ-008).
- Reading an old version needs git, which the workflow already requires.

## Option B: every artifact is a folder, every version a file, history in its own file

Each artifact is a folder. Each version is an immutable file (`v1.md`, `v2.md`, ...), never edited after it is saved. Everything that happens to the artifact (created, saved, linked, submitted, approved, returned, parked, marked stale) is appended to `history.jsonl` in the same folder, each entry carrying the hash of the one before it.

```
specgait new story "Create and version artifacts" --parent EP-001   # writes v1.md and history.jsonl
specgait edit ST-001-001        # copies the latest version to draft.md to work on
specgait save ST-001-001        # freezes draft.md as v2.md
specgait show ST-001-001@1      # reads v1.md
```

- Every version stays readable without git, and no saved version can change without its hash failing.
- Status and links are recorded in the history, not in a version file, so approving or linking never touches a saved version.
- The history file is separate from the content, append-only and hash-chained, so any edit outside the tool is detected.
- Pull requests show each new version as a new file rather than as a change; `specgait diff` shows the change.

## Down-selection (Step 3.3)

**Selected: Option B**, by the owner on Dec 11, 2026. Reason: with history in its own append-only file, separate from the content, it cannot be quietly changed. The Coding Agent had first recommended Option A for readable pull request diffs; that is recorded here, not lost.

What tamper resistance rests on, so it is not overstated: a file in git can still be edited by anyone with write access. Option B makes such an edit detectable, because the hash chain in `history.jsonl` and each version's hash break, and `specgait check` reports it. Preventing the edit relies on branch protection and CODEOWNERS on the repository.

The tool will store SpecGait's own artifacts this way once it exists; until then this repository keeps one Markdown file per artifact, by hand.
