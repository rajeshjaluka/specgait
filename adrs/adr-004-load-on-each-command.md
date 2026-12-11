---
id: ADR-004
type: adr
title: Read every artifact on each command, behind one storage module
version: 1
status: approved
owner: rajeshjaluka
derives_from: [DS-003, SPK-001]
governed_by: [FND-001]
drivers: [NFR-003, NFR-004]
decision: each command loads all artifact folders, replays histories and builds the graph in memory; no index cache
alternatives: [index cache (IDEA-003, parked)]
reversibility: easy
---

# ADR-004 Read every artifact on each command, behind one storage module

## Context

SPK-001 measured 10,000 artifacts and 50,000 links loading and hashing in about 64 to 116 ms and stale propagation in about 3 ms, against limits of 5 s (NFR-003) and 2 s (NFR-004).

## Decision

- `openRepo` reads every artifact folder, checks hashes, replays each history and builds the graph in memory. Commands work on that graph and exit.
- **Boundary rule:** only the storage module in `packages/core` reads or writes artifact folders. Everything else uses the in-memory graph. This keeps a cache, or the EP-002 server's long-lived graph, a change to one module.

## Alternatives considered

- **Index cache.** Faster at very large sizes, but a stale cache can give wrong answers and needs its own invalidation tests. Not needed at today's sizes. IDEA-003 stays parked, not rejected.

## Consequences

- What is on disk is always the answer.
- Revisit when a real repository passes about 100,000 artifacts, or when load time exceeds the DS-005 budget.

## Reversibility

Easy. A cache can be added behind `openRepo` with no change to the DS-002 contract.
