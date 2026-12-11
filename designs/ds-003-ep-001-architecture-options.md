---
id: DS-003
type: design
title: EP-001 architecture options
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [DS-002, SPR-001]
governed_by: [FND-001, FND-004]
---

# DS-003 EP-001 architecture options (Step 4.1)

This is the options analysis for Phase 4. Under the FND-001 decision rules, **nothing here is decided yet**. Each section gives the options, how they compare against the requirements and the SPK-001 results, and a recommendation. Once you choose, the choices become ADR-001 to ADR-004 (Step 4.4), and the threat model (4.2) and budgets (4.5) follow.

**How to choose.** Fill in the "Your choice" line in each section, or reply in the PR or the thread, for example "all recommended" or "1 B, rest recommended".

**Already decided, not reopened here:** TypeScript strict on Node.js 26 LTS, pnpm, Vitest and Biome (FND-001); the library plus command-line tool shape (IDEA-001); the folder, version file and history format (DS-001 Option B, DS-002).

**Simpler non-AI baseline (Step 4.1 "done when").** EP-001 makes no model calls at all, so every option below already is the non-AI baseline. Model calls first come up in later epics.

## Decision 1: Code layout

| | A. One package | B. pnpm workspace |
| --- | --- | --- |
| Shape | `src/` with folders for model, storage, rules, cli | `packages/core` (library), `packages/cli` (command line), later `packages/server` for IDEA-002 and EP-002 |
| Set-up cost | Lowest | A little more config (workspace file, project references) |
| Boundaries | By convention only; the CLI can reach into internals | Enforced: the CLI and later the server can use only what `core` exports, which is the DS-002 library API |
| Fit with what comes next | Needs a split later when the server (EP-002) arrives | The server slots in as a third package with no move |
| Reversible | Easy to split later, but imports move | Easy to merge later |

**Recommendation: B.** The DS-002 library API is the contract agents and the future server rely on (NFR-005). A package boundary makes the build prove that the CLI uses only that API, and EP-002 is already next in line.

**Your choice:**

## Decision 2: Two branches appending to the same history

Every PR is a branch. If two open branches both add entries to the same artifact's `history.jsonl` (for example, one approves EP-001 while the other marks it stale), git sees two different lines added at the same place. The hash chain also forks: both new entries point at the same previous entry.

| | A. One `history.jsonl`, repair after merge | B. One file per history entry | C. One open branch per artifact |
| --- | --- | --- | --- |
| How it works | Keep the DS-002 file. When git reports a conflict, `specgait reconcile <ID>` keeps both sides' entries, orders them by time and writes a "merge" entry that re-links the chain | `history/` folder inside the artifact; each entry is its own file named by time and hash, with `prev` pointing at its parent. Git never conflicts. A fork shows up as two entries with the same parent; `specgait check` reports it and `reconcile` adds a "merge" entry | Keep the DS-002 file. `specgait` refuses to change an artifact that another open branch has already changed |
| Git conflicts | Yes, the person or agent runs `reconcile` | None | None, but work is blocked instead |
| Tamper evidence (NFR-002) | Kept; the merge entry records both parents | Kept; same as git's own commit graph | Kept |
| Readable without the tool (NFR-001) | One file, easiest to read | Many small files, harder to read by eye; `specgait history` shows them in order | One file |
| Changes approved DS-002 | Adds a `reconcile` command | Changes the history format: needs DS-002 version 3 | Adds a lock rule; needs to know about other branches, which works poorly offline |
| Reversible | Easy | Medium: a format change after data exists needs a migration | Easy |

**Recommendation: B.** Parallel PRs touching the same artifacts are normal in this workflow (stale marks alone can touch thousands of artifacts, per SPK-001), and B is the only option where git never stops you with a conflict. The cost is a small DS-002 version 3 before the build starts, which is the cheapest time to change a format. If you would rather not reopen DS-002, A is the fallback.

**Your choice:**

## Decision 3: Validating files and parsing commands

| | A. zod schemas | B. JSON Schema first, with ajv |
| --- | --- | --- |
| Source of truth | TypeScript zod schemas; JSON Schema files are generated from them for agents and other tools | Hand-written JSON Schema files; TypeScript types generated from them |
| Errors | zod issues map directly to the DS-002 `fields` in refusals | ajv errors map too, with a bit more translation |
| Other libraries | `yaml` for headers and the workflow file, `commander` for the CLI | Same `yaml` and `commander` |
| Fit | One place to change a rule, checked by the TypeScript compiler | Language-neutral schemas are the original, which helps if a non-TypeScript tool ever writes artifacts |
| Reversible | Medium | Medium |

**Recommendation: A.** The rules (types, fields, allowed links and transitions) change often in early epics, and keeping them in TypeScript means the compiler catches every place a change breaks. Agents still get published JSON Schema files, so NFR-005 is met either way.

**Your choice:**

## Decision 4: Loading the graph for each command

| | A. Read every artifact on each command | B. Keep an index cache |
| --- | --- | --- |
| How it works | Each command reads all folders, replays histories and builds the graph in memory, then exits | A cache file (for example `.specgait/index.json`, not committed) holds the computed state; commands rebuild only folders whose files changed |
| Speed, per SPK-001 | 10,000 artifacts and 50,000 links load in about 64 to 116 ms; stale propagation about 3 ms. Well under NFR-003 (under 5 s) and NFR-004 (under 2 s) | Faster still, but the gain is not needed at today's sizes |
| Risk of wrong answers | None: what is on disk is the answer | A stale cache can give a wrong answer, which needs its own checks |
| Effort | Lowest | Extra code and tests for cache invalidation |
| Reversible | Easy: a cache can be added later behind the same library API | Easy to remove |

**Recommendation: A.** The spike shows the simple way is 20 to 40 times inside the limits. A cache can come later if real repositories grow past that, with no change to the contract. This is also the IDEA-003 (SQLite index) idea, which stays parked rather than rejected.

**Your choice:**

## What happens after you choose

1. ADR-001 to ADR-004 record each choice with context, alternatives and consequences, linked to the requirements that drove it (Step 4.4), with a Mermaid diagram of the package and data layout.
2. If you pick 2B, DS-002 version 3 changes the history format.
3. The threat model (4.2), schemas and budgets (4.5), and the gate PR (4.6) follow, and the Phase 4 gate is your merge.
