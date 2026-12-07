---
id: IDEA-004
type: idea
title: Database first with Markdown export
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-001]
addresses: [ST-001-001, ST-001-002, ST-001-003, ST-001-004, ST-001-005, ST-001-006, ST-001-007]
---

# IDEA-004 Database first with Markdown export

## Approach (Step 2.1)

PostgreSQL holds artifacts, versions, links and events; Markdown files are exported for portability.

**Assumptions.** Many concurrent writers, or hosting for several teams.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | Fast, but needs a running database |
| Dependencies | High | Database server, migrations, hosting |
| Security | Medium | Credentials and network access to manage |
| NFR-001 portability | Partly | Only through export |
| Effort | High | Largest option |
| Confidence | High | Well-known technology |

**Verdict.** Recommend parking: it gives up the file-native design that the workflow dogfoods, and SPK-001 shows it is not needed for speed. Reconsider for a hosted, multi-team version.
