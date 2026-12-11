---
id: DS-002
type: design
title: EP-001 interface contract
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-001]
governed_by: [FND-001, FND-002, FND-003]
---

# DS-002 EP-001 interface contract

The full contract for the EP-001 library and command-line tool (Step 3.4), using Option A from DS-001. Phase 4 decides how to build it; this document fixes what users and agents see.

## 1. Artifact file format

One Markdown file per artifact. Three parts, in this order:

```
---                                   1. Header (YAML front matter)
id: BA-001-001-001
type: assertion
title: Create an artifact
version: 2
status: proposed
owner: rajeshjaluka
derives_from: [ST-001-001]
governed_by: [FND-002]
---

# BA-001-001-001 Create an artifact    2. Content
Given ... when ... then ...

## History                            3. History (append-only)

- 2026-12-11T15:30:00Z · rajeshjaluka (user) · created · version 1 · sha256:3f2a…
- 2026-12-12T09:10:00Z · claude-code (agent, step 1.3) · saved · version 2 · sha256:91c0…
- 2026-12-12T09:12:00Z · rajeshjaluka (user) · submitted · version 2
- 2026-12-12T10:00:00Z · rajeshjaluka (user, business-user) · returned · version 2
  > Feedback: the "then" clause should name the owner field.
```

- **Header fields:** `id`, `type`, `title`, `version`, `status`, `owner`, plus one list per link type the workflow definition declares (`derives_from`, `verifies`, `implements`, `supersedes`, `caused_by`, `governed_by`). Links are stored on the dependent artifact.
- **Content hash:** SHA-256 of the header without `status`, plus the content. The History section is excluded (BA-001-001-004 version 2). Each `saved` or `created` entry records the hash of that version.
- **History entries:** one line each, then optional indented feedback lines. Fields: UTC timestamp, actor, actor kind (`user` or `agent`) with a role or workflow step if any, action, version, and the hash for saves. Actions: `created`, `saved`, `linked`, `unlinked`, `submitted`, `approved`, `returned`, `parked`, `reactivated`, `marked stale`, `confirmed unaffected`, `superseded`. The tool never edits or removes an entry (BA-001-007-002).
- **Earlier versions:** read from git at the commit whose History entry saved that version.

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
| `specgait save <ID>` | Record the edited file as the next version | BA-001-001-002, BA-001-003-003, BA-001-005-005 |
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
| `specgait check` | Validate every file: headers, links, hashes, history | BA-001-001-004, BA-001-007-002 |

Staleness is applied by `approve` and `confirm`, never by `save` on a draft (BA-001-005-001 to BA-001-005-003, BA-001-005-007).

## 5. Output and errors

- **Success, `--json`:** `{ "ok": true, "result": { ... } }`. Each command's `result` has a JSON Schema in `schemas/` (written in Phase 4).
- **Refusal:** `{ "ok": false, "error": { "code": "...", "message": "...", "fields": [...] } }`. Codes include `invalid_field`, `unknown_type`, `link_not_allowed`, `cycle`, `no_parent`, `transition_not_allowed`, `not_a_member`, `agent_cannot_decide`, `quorum_invalid`, `locked_under_review`, `hash_mismatch`, `not_found`.
- **Exit codes:** 0 success, 1 refused by a rule, 2 usage error, 3 not found, 4 integrity failure.
- Messages name each invalid field (BA-001-001-003) and show the allowed pairs or the cycle where relevant (BA-001-002-002, BA-001-002-003).

## 6. Library

The command-line tool is a thin layer over a TypeScript library with the same operations:

```ts
const repo = await openRepo(path);               // loads and checks all files
await repo.create({ type, title, owner, parents, content, actor });
await repo.save(id, actor);
await repo.link(from, linkType, to, actor);      // and unlink
await repo.submit(id, actor);
await repo.decide(id, { outcome: "approve" | "return" | "park", role, feedback, actor });
await repo.confirm(id, role, actor);
repo.impact(id); repo.trace(id, "up" | "down");
repo.coverage(epicIds); repo.readiness(epicIds); repo.history(id);
```

Every operation returns a typed result or throws a `SpecGaitError` with the same `code` and `fields` as the JSON output. IDEA-002's server (for EP-002) will call this library.

## 7. Out of this contract

How files are parsed, cached and written, and the JSON Schemas themselves, are Phase 4 decisions (ADRs and Step 4.5).
