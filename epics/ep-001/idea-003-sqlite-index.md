---
id: IDEA-003
type: idea
title: Files plus a SQLite index
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [EP-001]
addresses: [ST-001-001, ST-001-002, ST-001-003, ST-001-004, ST-001-005, ST-001-006, ST-001-007]
---

# IDEA-003 Files plus a SQLite index

## Approach (Step 2.1)

Files stay the source of truth; a SQLite database is rebuilt from them as an index for faster queries.

**Assumptions.** Queries become slow enough to need an index.

## Feasibility scorecard (Step 2.2)

| Criterion | Score | Evidence |
| --- | --- | --- |
| Token and API cost | None | No model calls |
| Compute | Low | An index is not needed at the measured scale |
| Dependencies | Medium | Native SQLite binding |
| Security | Low | Derived data only |
| NFR fit | Meets | Index is rebuildable |
| Effort | Medium | Two representations to keep in step |
| Confidence | Medium | Not needed by SPK-001 |

**Verdict.** Recommend parking: SPK-001 shows no need at 10,000 artifacts. Reconsider above about 100,000 artifacts.
