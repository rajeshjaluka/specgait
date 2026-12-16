---
id: OQ-023
type: open-question
title: How SpecGait talks to git
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-003, DS-008, SPK-002, NFR-012]
affects: [BA-003-001-003, BA-003-001-004, BA-003-001-005, BA-003-005-001]
---

# OQ-023 How SpecGait talks to git

**Question.** The branch report, `sync` and the size check all read git. How should the library call it?

**Context.** GitHub, GitLab and Bitbucket all host plain git repositories, so this choice works the same for every host. What differs by host (pull requests, automatic branch deletion, protection rules) is host integration, deferred by OQ-018. Most people will use SpecGait in a browser, and power users such as developers through git and the command line. NFR-012 (EP-002) already places git work on the team's shared SpecGait server, which commits and pushes for business users, or on a developer's own clone. The browser talks to the server; git never runs in the browser.

**Options.**

1. **Run the `git` command.** Works with any host and with the user's existing remotes, credential helpers and SSH setup, so SpecGait stores no credentials (NFR-013). No new dependency (ADR-003). Has every git feature, including `git cherry` for squash detection, measured in SPK-002 (37 of 37 found, 44 branches in 0.7 s). Handles large repositories, partial clones and worktrees. Needs git installed with a minimum version, careful parsing (machine-readable formats, `LC_ALL=C`), branch names passed after `--`, and never a shell string.
2. **isomorphic-git (JavaScript library).** No git install, and it can run in a browser. Has no `git cherry`, so squash detection would be rebuilt and re-measured; slower on large repositories; needs a dependency ADR; does not use git's credential helpers. In a browser, hosts do not allow a page to clone directly, so every clone would go through a proxy that sees each user's token (against NFR-013), and each browser downloads the whole repository.
3. **simple-git (wrapper around the `git` command).** Still needs git installed and adds a dependency; saves a little parsing code for the few commands SpecGait runs.
4. **Native bindings (nodegit, es-git, libgit2).** Fast and structured, but compiled per operating system, which makes installs and CI fragile; same `git cherry` gap; needs an ADR.
5. **Each host's API (GitHub, GitLab, Bitbucket).** One adapter and one token per host, against NFR-013 and NFR-015. Not a replacement for git; it is how OQ-018's later host support (for example pull request links) would work.
6. **Option 1 behind a small internal interface.** The library calls a narrow git reader (list branches, find merged branches, count changed lines), implemented first by running the `git` command. A host adapter (option 5) can sit beside it later, and the engine can change, without touching EP-003's logic.

**Recommended (Coding Agent).** Options 1 and 6 together. The shared server in NFR-012 runs this same engine for browser users, so it must run git for many users safely: one clone per team and one write at a time. That requirement goes to EP-002's Phase 4.

**Decision.** Option 1 and 6 together.

**Effect on the spec (added by the Coding Agent).** An ADR records the decision: the library calls a small internal git reader (list branches, find merged branches, count changed lines), implemented by running the `git` command with machine-readable output, `LC_ALL=C`, names after `--` and no shell strings. A minimum git version is set in that ADR. A host adapter (OQ-018) can be added beside the git reader later. EP-002's Phase 4 must cover the shared server running git for many users: one clone per team and one write at a time. No new dependency.
