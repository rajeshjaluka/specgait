---
id: IDEA-001
type: idea
title: File-native library and command line
version: 1
status: approved
owner: rajeshjaluka
derives_from: [EP-001]
addresses: [ST-001, ST-002, ST-003, ST-004, ST-005, ST-006, ST-007]
---

# IDEA-001 File-native library and command line

## Approach (Step 2.1)

A TypeScript library and command line tool read the Markdown files in the git working tree, build the graph in memory for each command, and write status changes back to the files. Events go to an append-only log in the repository; git history is the second record. Status changes still land through pull requests.

**Assumptions.** The graph fits in memory; one writer at a time (a pull request) is enough for EP-001.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls; plain code |
| Compute | Low | SPK-001: load 116 ms, stale propagation 3 ms, traces under 3 ms at 10,000 artifacts and 50,000 links |
| Dependencies | Low | Node.js, a YAML front-matter parser, git |
| Security | Medium | Files can be edited outside the tool, so BA-038 relies on content hashes, branch protection and CODEOWNERS on `approvals/` and `runs/` |
| NFR-001 portability | Meets | Files are the store |
| NFR-002 integrity | Meets | Hash checked on load; SPK-001 hashed every file within the load time |
| NFR-003 and NFR-004 | Meets | SPK-001, far under 5 s and 2 s |
| NFR-005 agent access | Meets | Command line with JSON output |
| NFR-006 attribution | Meets | Every event records an actor; git records the committer |
| Effort | Low | Smallest option |
| Confidence | High | Measured, not estimated |

**Verdict.** Recommended for EP-001.
