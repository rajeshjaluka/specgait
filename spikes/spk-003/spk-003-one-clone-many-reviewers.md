---
id: SPK-003
type: spike
title: One shared server clone recording outcomes for many reviewers
version: 1
status: approved
owner: rajeshjaluka
derives_from: [IDEA-011, IDEA-012]
verifies: [NFR-008, NFR-009, NFR-012, BA-002-003-001, BA-002-003-007]
---

# SPK-003 One shared server clone recording outcomes for many reviewers

**Question.** Can one server, with one clone of the team's repository and one write at a time (ADR-006, DS-009), record review outcomes from many reviewers into the history files and push them, while developers push to the same repository, without losing, duplicating or corrupting any outcome, and fast enough for the interface? And for IDEA-012, can it build every reviewer's queue from the open review branches in time?

**Kill criteria, set before running.**

- Kill both ideas if any outcome is lost or duplicated, or any history chain breaks.
- Kill both ideas if the p95 time from a reviewer's click to the outcome being pushed is over 2 s with 10 reviewers at once (local host, NFR-008).
- Kill IDEA-012 if building all queues from 50 open review branches on 10,000 artifacts takes over 2 s (NFR-008).

**Method.** `spike.mjs` (git and Node only; uses the Sprint 001 `history.ts` for chains and the ADR-002 merge driver in `driver.mjs`). A bare repository stands in for the host. 10,000 artifacts, each with a version file and a history file.

- **The writer:** one queue; each write takes every waiting outcome, builds a commit without a working tree (temporary index, batch read, batch object write), and pushes with a lease on each ref it changes, all refs in one atomic push. If anyone else moved a ref, nothing is pushed; it fetches and re-applies its appends to the new tip, so every entry's `prev` hash matches what is really on the host.
- **S1 (IDEA-011):** 10 reviewers record 200 approvals at random times over 30 s on the default branch; each approval also marks 0 to 10 dependents stale. A developer pushes to the default branch every 1 to 2 s at the same time.
- **S2 (both):** 20 open pull requests, each adding a version to 1 to 3 artifacts, checked after S1 with `git merge-tree`: once without the driver (as GitHub's merge button) and once with it.
- **S3 (IDEA-012):** 50 open review branches with 1 to 5 submitted artifacts each; fetch all, find each branch's changed history files and read them. Then refresh after one branch changes.
- **S4 (IDEA-012):** 150 approvals at random times over 30 s on those 50 branches.

**Environment.** Cloud container, 4 CPUs, Linux, git 2.43, Node 22. Three runs of the final script; raw output in `results.json` (two earlier tuning runs are not included).

## Results

| Measure | Limit | Run 1 | Run 2 | Run 3 |
| --- | --- | --- | --- | --- |
| S1 lost, duplicated, broken chains | 0 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| S1 p95 click to pushed | 2,000 ms | 509 ms | 515 ms | 823 ms |
| S1 pushes retried after another push | — | 7 | 7 | 8 |
| S2 open PRs GitHub's button would refuse | — | 2 of 20 | 4 of 20 | 4 of 20 |
| S2 conflicts with the SpecGait driver | — | 0 | 0 | 0 |
| S3 cold queue from 50 branches | 2,000 ms | 1,557 ms | 1,695 ms | 1,696 ms |
| S3 refresh after one branch changes | — | 79 ms | 58 ms | 68 ms |
| S4 p95 click to pushed | 2,000 ms | 511 ms | 566 ms | 537 ms |
| S4 found, broken chains | 150, 0 | not checked | not checked | 150, 0 |

**First attempt.** The first writer spawned three git processes for every file it changed. Its S1 p95 was 85 s, because one approval with stale marks touches many files. Batching to a fixed number of processes per write fixed it. The lesson for Phase 4: the server must write with batched git plumbing, not one command per file.

## Decision

**Continue with IDEA-011 and IDEA-012.** No criterion was hit. IDEA-012's cold queue passes with the least margin (about 1.7 s), so the server must keep queues warm by refreshing only changed branches (about 70 ms).

## Limits

- The host was a local bare repository. A push to GitHub adds network time, often 0.5 to 1.5 s, which could take p95 past 2 s. Phase 3 should show an outcome as recorded at once and as shared when the push finishes; Phase 4 should measure against a real host.
- S2 counts depend on the synthetic overlap between pull requests and stale marks. What does not depend on it: any pull request that adds to a history file the server also added to cannot use GitHub's merge button, and the driver merges all of them. Under either idea, history files are best merged by the server or the Coding Agent, as ADR-002 already says.
- 10 reviewers and 50 open branches are a small team's load; the queue cost of IDEA-012 grows with open branches.
- The spike does not build an interface, sign-in or permissions; those carry no comparable risk and are left to Phases 3 and 4.
