---
id: DS-001
type: design
title: EP-001 interface contract options
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-001]
governed_by: [FND-001, FND-002]
---

# DS-001 EP-001 interface contract options

EP-001 has no screens, so Phase 3 uses the non-UI variant: low-fidelity contract sketches (Step 3.1), a down-selection (Step 3.3), and a full contract in DS-002 (Step 3.4). IDEA-001 fixes the shape: a TypeScript library with a command-line tool over Markdown files in git.

The one choice that changes the contract is **where versions and history live**.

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

## Option B: every version is its own file

Each artifact is a folder; each version is an immutable file (`v1.md`, `v2.md`), and history is a separate log file in the folder.

```
specgait new story "Create and version artifacts" --parent EP-001
specgait save ST-001-001            # copies v1.md to v2.md
specgait show ST-001-001@1          # reads v1.md
```

- Old versions are readable without git.
- Every new version is a whole new file, so pull requests show additions instead of changes, and the repository grows quickly.
- History sits in a different file from the content.

## Down-selection (Step 3.3)

**Selected: Option A.** It keeps reviews readable, matches the existing repository, and puts each artifact's history inside the artifact as the owner asked. Option B is recorded here, not lost; reconsider it if the tool must work without git.
