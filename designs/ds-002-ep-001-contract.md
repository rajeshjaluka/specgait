---
id: DS-002
type: design
title: EP-001 interface contract
version: 3
status: approved
owner: rajeshjaluka
derives_from: [DS-001]
governed_by: [FND-001, FND-002, FND-003]
---

# DS-002 EP-001 interface contract

The full contract for the EP-001 library and command-line tool (Step 3.4), using Option B from DS-001: each artifact is a folder of immutable version files with a separate, hash-chained history file. Phase 4 decides how to build it; this document fixes what users and agents see.

## 1. Artifact storage format

Each artifact is a folder named after its lowercase ID, under the folder for its type and epic:

```
epics/ep-001/assertions/ba-001-001-001/
  v1.md            version 1, immutable
  v2.md            version 2, immutable
  draft.md         optional working copy while the owner edits; not a version
  history.jsonl    append-only, hash-chained log of everything that happened
```

**Version files** (`vN.md`): a YAML header with `id`, `type`, `title`, `version`, `owner`, then the content in Markdown. A version file is written once by `save` and never changed. Its content hash is the SHA-256 of the whole file (BA-001-001-004 version 3).

**History file** (`history.jsonl`): one JSON object per line, appended only. Status and links live here, not in version files, so approving, linking or marking stale never touches a saved version.

```
{"seq":1,"at":"2026-12-11T15:30:00Z","actor":"rajeshjaluka","kind":"user","action":"created","version":1,"hash":"sha256:3f2a…","prev":null}
{"seq":2,"at":"2026-12-11T15:31:00Z","actor":"rajeshjaluka","kind":"user","action":"linked","link":"derives_from","target":"ST-001-001","prev":"sha256:8c1d…"}
{"seq":3,"at":"2026-12-12T09:10:00Z","actor":"claude-code","kind":"agent","step":"1.3","action":"saved","version":2,"hash":"sha256:91c0…","prev":"sha256:44be…"}
{"seq":4,"at":"2026-12-12T09:12:00Z","actor":"rajeshjaluka","kind":"user","action":"submitted","version":2,"prev":"sha256:07aa…"}
{"seq":5,"at":"2026-12-12T10:00:00Z","actor":"rajeshjaluka","kind":"user","role":"business-user","action":"returned","version":2,"feedback":"The then clause should name the owner field.","prev":"sha256:c3f9…"}
```

- **Actions:** `created`, `saved`, `linked`, `unlinked`, `submitted`, `approved`, `returned`, `parked`, `reactivated`, `marked_stale`, `confirmed`, `superseded`, `feedback_addressed`, `merged`.
- **Hash chain:** `prev` is the SHA-256 of the previous line. Editing or deleting a line breaks the chain; `specgait check` reports it (BA-001-007-002, BA-002-003-007).
- **Parallel branches (version 3, ADR-002):** when two branches append to the same history, the `specgait merge-history` git merge driver keeps both sides' entries unchanged, ours first, then theirs, and closes them with a `merged` entry: `{"action":"merged","parents":["sha256:…","sha256:…"],"fork":"sha256:…","prev":"sha256:…"}`. The first of their entries keeps its `prev` pointing at the fork; `check` accepts that only inside a segment closed by a `merged` entry. `seq` is the line number after the merge. If replaying the merged history breaks a rule, the driver refuses and leaves the conflict.
- **Current state** (status, links, open feedback) is computed by replaying the history. Links are stored on the dependent artifact's history.
- **Readable without the tool** (NFR-001): version files are Markdown and the history is plain JSON lines.

## 2. Workflow definition and approval groups

- **Workflow definition:** `workflow/software-engineering.yaml` declares artifact types and their ID prefixes, link types, allowed link pairs, root types and which links carry staleness (BA-001-001-001, BA-001-002-002, BA-001-002-005, BA-001-005-001).
- **Approval groups:** read from the fenced `yaml` block under "Approval groups" in FND-003, so there is one source.
- **Gates:** each artifact type maps to the phase whose gate approves it, in the workflow definition.

## 3. Identity

- The actor is `--as <username>` or the `SPECGAIT_ACTOR` environment variable.
- An agent sets `SPECGAIT_AGENT=<agent name>` and optionally `SPECGAIT_STEP=<step>`; its actions are recorded as kind `agent` (BA-001-007-004), and any approve, return or park by an agent is refused (BA-001-004-005).
- In the file-based version, identity is trusted, and git commits and pull requests are the check. Sign-in arrives with EP-002.

## 4. Command-line tool

Every command accepts `--json` for structured output (NFR-005) and `--repo <path>` (default: current folder).

| Command | What it does | Assertions |
| --- | --- | --- |
| `specgait new <type> "<title>" [--parent ID]... [--owner U]` | Create an artifact at version 1, draft | BA-001-001-001, BA-001-001-003 |
| `specgait edit <ID>` | Copy the latest version to `draft.md`; refused while under review | BA-001-003-003, BA-001-005-005 |
| `specgait save <ID>` | Freeze `draft.md` as the next version file | BA-001-001-002, BA-001-003-003, BA-001-005-005 |
| `specgait diff <ID>@<a> <ID>@<b>` | Show what changed between two versions | BA-001-001-002 |
| `specgait show <ID>[@version]` | Show a version and its direct links; check its hash | BA-001-001-004, BA-001-002-004 |
| `specgait link <ID> <link-type> <ID>` / `unlink` | Add or remove a typed link | BA-001-002-001 to BA-001-002-003, BA-001-002-006 |
| `specgait submit <ID>` | Draft to proposed | BA-001-002-005, BA-001-003-001 |
| `specgait approve <ID> --role R` | Record an approval; approve the version when quorum is met | BA-001-004-001 to BA-001-004-007, BA-001-004-009, BA-001-003-004 |
| `specgait return <ID> --role R --feedback "..."` | Return with feedback | BA-001-004-008 |
| `specgait park <ID> --role R --reason "..."` / `reactivate <ID>` | Park or bring back | BA-001-004-010, BA-001-003-005 |
| `specgait confirm <ID> --role R` | Confirm a stale version is unaffected | BA-001-005-004 |
| `specgait impact <ID>` | List what would become stale; changes nothing | BA-001-005-006 |
| `specgait trace <ID> --up` / `--down` | Upstream chains or downstream dependents | BA-001-006-001, BA-001-006-002 |
| `specgait coverage <EP-ID>...` | Coverage report | BA-001-006-003 |
| `specgait readiness <EP-ID>...` | Readiness report | BA-001-006-004 |
| `specgait history <ID>` | History entries in time order | BA-001-007-003 |
| `specgait check` | Validate every folder: version hashes, the history chain, links and headers | BA-001-001-004, BA-001-007-002 |
| `specgait init` | Register the history merge driver in the local git config (version 3) | BA-001-007-001 |
| `specgait merge-history <base> <ours> <theirs>` | Git merge driver for `history.jsonl`; not run by hand (version 3) | BA-001-007-001, BA-001-007-002 |

Staleness is applied by `approve` and `confirm`, never by `save` on a draft (BA-001-005-001 to BA-001-005-003, BA-001-005-007).

## 5. Output and errors

- **Success, `--json`:** `{ "ok": true, "result": { ... } }`. Each command's `result` has a JSON Schema in `schemas/` (DS-005, ADR-003).
- **Refusal:** `{ "ok": false, "error": { "code": "...", "message": "...", "fields": [...] } }`. Codes include `merge_conflict`, `invalid_field`, `unknown_type`, `link_not_allowed`, `cycle`, `no_parent`, `transition_not_allowed`, `not_a_member`, `agent_cannot_decide`, `quorum_invalid`, `locked_under_review`, `hash_mismatch`, `history_chain_broken`, `not_found`.
- **Exit codes:** 0 success, 1 refused by a rule, 2 usage error, 3 not found, 4 integrity failure.
- Messages name each invalid field (BA-001-001-003) and show the allowed pairs or the cycle where relevant (BA-001-002-002, BA-001-002-003).

## 6. Library

The command-line tool is a thin layer over a TypeScript library with the same operations:

```ts
const repo = await openRepo(path);               // loads and checks all files
await repo.create({ type, title, owner, parents, content, actor });
await repo.edit(id, actor);                     // creates draft.md
await repo.save(id, actor);                     // freezes draft.md as the next version
await repo.link(from, linkType, to, actor);      // and unlink
await repo.submit(id, actor);
await repo.decide(id, { outcome: "approve" | "return" | "park", role, feedback, actor });
await repo.confirm(id, role, actor);
repo.impact(id); repo.trace(id, "up" | "down");
repo.coverage(epicIds); repo.readiness(epicIds); repo.history(id);
repo.diff(id, versionA, versionB); repo.check();
```

Every operation returns a typed result or throws a `SpecGaitError` with the same `code` and `fields` as the JSON output. IDEA-002's server (for EP-002) will call this library.

## 7. Out of this contract

How files are parsed, cached and written is decided in ADR-001 to ADR-004; the JSON Schemas are in DS-005.

## Change log

- Version 3 (Phase 4): `merged` history action, `init` and `merge-history` commands, and the `merge_conflict` error code, from ADR-002.
