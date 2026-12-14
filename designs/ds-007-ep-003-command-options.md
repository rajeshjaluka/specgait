---
id: DS-007
type: design
title: EP-003 command options
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [EP-003, IDEA-006, IDEA-009, IDEA-010]
governed_by: [FND-001, FND-002]
---

# DS-007 EP-003 command options

EP-003 has no screens, so Phase 3 uses the non-UI variant, as EP-001 did with DS-001 and DS-002: low-fidelity command sketches with options (Step 3.1), the owner's pick (Step 3.3), and then the full command contract as a new version of DS-002 (Step 3.4).

Most of the shape is already fixed by the approved spec and ideas:

- Settings live in the workflow definition, so a change is a new version with history and the FND-003 gate (BA-003-002-004). No new settings store.
- The size check warns and never blocks (OQ-016), so it always exits 0 unless git fails.
- Git only (OQ-018). No host token (NFR-013).
- Every new command keeps the Sprint 001 conventions: `--json` envelope, snake_case keys, exit codes 0 to 4.

Three choices remained. Each one changes what users type, so they were the owner's to pick. This is version 2: the owner reviewed version 1 and chose 1A, 2A and 3A (see the down-selection below).

## Choice 1: how the new commands are named

**Option A: a group per new area, issues through the generic `new`.** (Recommended)

```
specgait increment new --implements ST-003-002 ST-003-007
specgait increment plan SPR-002
specgait increment split INC-012 --parts 2
specgait increment size [INC-012] [--base origin/main]
specgait increment describe INC-012
specgait branches [--delete]
specgait sync
specgait new issue "Coverage misses parked stories" --affects BA-001-006-003
```

- Groups the increment commands so `specgait increment --help` shows them together.
- An issue is an ordinary artifact type, so it reuses `new`, `submit`, `approve`, `trace` with no new verbs.
- Matches how git and gh group subcommands (`gh pr create`).

**Option B: flat verbs.**

```
specgait group ST-003-002 ST-003-007
specgait plan SPR-002
specgait split INC-012 --parts 2
specgait size [INC-012]
specgait describe INC-012
specgait branches [--delete]
specgait sync
specgait new issue "..." --affects BA-001-006-003
```

- Shorter to type.
- `plan`, `size` and `describe` read as if they apply to any artifact, which they do not, and they take names a later epic may want.

## Choice 2: how a person adjusts a proposed plan (BA-003-004-003)

**Option A: the plan is a file the person edits.** (Recommended)

```
specgait increment plan SPR-002          # writes sprints/sprint-002/plan.yaml, saves nothing else
# edit plan.yaml: move items between increments, reorder, mark a split
specgait increment plan SPR-002 --check  # re-checks: every item once, buildable order
specgait increment plan SPR-002 --save   # writes one INC draft per entry
```

- Works the same for a person and an agent; the edit shows up in the pull request diff.
- No prompts, so it runs in CI and in scripts.

**Option B: adjust with flags, nothing written until saved.**

```
specgait increment plan SPR-002
specgait increment plan SPR-002 --join 2,3 --move ST-003-006:1 --save
```

- Nothing to clean up if the plan is abandoned.
- Long command lines for more than one or two changes, and the reasoning is not visible in review.

## Choice 3: how a person confirms deleting a merged branch (OQ-021)

**Option A: name each branch to delete.** (Recommended)

```
specgait branches                                   # report only, changes nothing
specgait branches --delete st-003-001-branches st-003-002-settings
```

- Only branches that the report offers and that are named are deleted; any other name is refused and nothing is deleted.
- Refused when `SPECGAIT_AGENT` is set, and refused unless the actor is the branch's author or a developer-group member.
- Works without a terminal, so it can run from the review interface later (EP-002).

**Option B: an interactive yes or no for each offered branch.**

```
specgait branches --delete
  st-003-001-branches  merged by squash (#41)   delete? [y/N]
```

- Hard to delete by mistake.
- Needs a terminal, so it cannot run from scripts, CI or another interface; an agent with a terminal could still answer it.

## Down-selection (Step 3.3)

**Selected: 1A, 2A and 3A**, by the owner on Dec 14, 2026, after comparing them with GitHub Spec Kit:

- **1A** matches Spec Kit's terminal tool, which groups commands by noun (`specify extension add`, `specify preset search`).
- **2A** matches Spec Kit's loop of writing `plan.md` and `tasks.md` for a person to review and edit before the next step, with a read-only consistency check (`/speckit-analyze`) like `--check`. The plan file stays YAML.
- **3A** has no counterpart in Spec Kit, which does not clean up branches.

Options 1B, 2B and 3B are kept here with their reasons, not rejected. The full contract is DS-008.
