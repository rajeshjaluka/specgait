---
id: SPK-001
type: spike
title: File-based graph performance
version: 1
status: approved
owner: rajeshjaluka
derives_from: [IDEA-001]
verifies: [NFR-003, NFR-004]
---

# SPK-001 File-based graph performance

**Question.** Can a graph kept as Markdown files with front-matter headers meet NFR-003 (stale propagation under 5 seconds) and NFR-004 (traces under 2 seconds) on 10,000 artifacts and 50,000 links?

**Kill criteria, set before running.** Kill IDEA-001 if loading the graph plus stale propagation takes 5 seconds or more, or loading plus a trace takes 2 seconds or more.

**Method.** `bench.mjs` (no dependencies) generates 10,000 synthetic artifact files with 50,000 typed links, then runs three rounds of: load every file and hash it (NFR-002), propagate staleness from a foundation artifact and from an epic, trace downstream and upstream, and, in the last round, write the new status into every affected file. A separate step timed committing those status changes with git. Raw output is in `results.json`.

**Environment.** v22.23.5 in the Linux VM of the Claude desktop app on the owner's Mac (4 cores, 4 GB), local disk. FND-001 specifies Node.js 26; the gap does not change the conclusion.

## Results (milliseconds)

| Round | Load and hash all files | Stale propagation from a foundation | Downstream trace | Upstream trace |
| --- | --- | --- | --- | --- |
| 1 | 116 | 3.2 | 1.7 | 0.12 |
| 2 | 71 | 3.0 | 1.7 | 0.04 |
| 3 | 64 | 1.7 | 0.9 | 0.04 |

- A foundation change marked 3,825 artifacts stale; an epic change marked 375.
- Writing the stale status into those 3,825 files took 79 ms; committing them with git took about 160 ms.
- Worst case end to end, load plus propagation plus write plus commit: under 0.5 seconds, about 10 times under NFR-003. Load plus trace: about 0.1 seconds, about 15 times under NFR-004.

## Decision

**Continue with IDEA-001.** Both kill criteria pass with a wide margin. NFR-003 and NFR-004 can stay as written.

## Limits

- Synthetic graph; real artifacts have longer bodies. Load time grows with file size, which leaves plenty of margin.
- One writer at a time. Concurrent edits are handled by git and pull requests, not measured here.
- Measured once, on one machine. Rerun `node spikes/spk-001/bench.mjs <empty-dir>` on other machines if needed.
