---
id: SPK-002
type: spike
title: Finding merged branches with git alone
version: 1
status: proposed
owner: rajeshjaluka
derives_from: [IDEA-009]
verifies: [BA-003-001-003, BA-003-001-004, NFR-015]
---

# SPK-002 Finding merged branches with git alone

**Question.** Can SpecGait tell, using git alone (OQ-018), whether a branch's work is already on the default branch when teams merge by squash, rebase or merge commit?

**Kill criteria, set before running.** Kill IDEA-009 if any branch with work not on the default branch is reported as merged (a false positive would delete work), or if fewer than 90% of SpecGait's own merged pull requests are found.

**Method.** `detect.sh` (git only) checks each branch: ancestor of main, else squash (a temporary commit with the branch's whole change, compared by patch-id with `git cherry`), else rebase (`git cherry` per commit). Data: the head of every one of SpecGait's 38 pull requests (37 squash-merged, PR 17 closed without merging), plus synthetic branches: new unmerged work, extra work added after a squash merge, work on a very old base, a merge commit, a rebase merge, and a squash merge whose conflict was resolved by hand. Raw output is in `results.txt`.

**Environment.** git 2.x in the cloud container, Linux.

## Results

| Case | Expected | Result |
| --- | --- | --- |
| 37 squash-merged pull requests | merged | 37 of 37 merged |
| PR 17, closed without merging | kept | kept |
| New unmerged work | kept | kept |
| Extra commit after a squash merge | kept | kept |
| Work on a very old base | kept | kept |
| Merge commit | merged | merged |
| Rebase merge | merged | merged |
| Squash merge with a hand-resolved conflict | merged | **kept** (safe miss) |

All 44 branches were checked in 0.7 seconds.

## Decision

**Continue with IDEA-009.** No false positives; 100% of SpecGait's own merged pull requests found.

## Limits and spec impact

- A squash merge whose conflict was resolved by hand changes the patch, so the branch is kept. That is the safe direction; the report says "work not found on main" and a person can still delete it by hand.
- After a squash merge, the number of "unmerged commits" is not meaningful (an extra commit after a squash merge showed 3), so the report should say that a branch has work not on the default branch, not count commits.
- BA-003-001-003 and BA-003-001-004 say "commits ... on the default branch". After a squash merge, the branch's commits are never on the default branch, only their change is, so both assertions and EV-034 need version 2 wording: "whose changes are already on the default branch, whether merged, squashed or rebased".
