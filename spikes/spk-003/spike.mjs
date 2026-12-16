// SPK-003: can one shared server clone record review outcomes for many reviewers at once?
// Usage: node spike.mjs <scratch-dir> [artifacts=10000] [reviewers=10] [outcomes-per-reviewer=20]
// Needs git 2.38 or later (merge-tree --write-tree). No dependencies; imports the Sprint 001 history code.
//
// Scenarios
//   S1 Idea A: outcomes committed to the default branch by one writer, while a developer also pushes to it.
//   S2 Any idea: open pull requests that GitHub's merge button would refuse after S1, with and without the
//      SpecGait history merge driver (ADR-002).
//   S3 Idea B: build every reviewer's queue from 50 open review branches.
//   S4 Idea B: outcomes committed to those review branches by the same writer.
import { execFile } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { promisify } from "node:util";
import { sha256 } from "../../packages/core/src/hash.ts";
import { brokenLine } from "../../packages/core/src/history.ts";

const run = promisify(execFile);
const dir = resolve(process.argv[2] ?? "/tmp/spk-003");
const N = Number(process.argv[3] ?? 10000);
const REVIEWERS = Number(process.argv[4] ?? 10);
const PER_REVIEWER = Number(process.argv[5] ?? 20);
const WINDOW_MS = 30_000; // reviewers click at random times inside this window
const OPEN_PRS = 20;
const REVIEW_BRANCHES = 50;
const DRIVER = resolve(import.meta.dirname, "driver.mjs");
const env = { ...process.env, GIT_CONFIG_COUNT: "2", GIT_CONFIG_KEY_0: "gc.auto", GIT_CONFIG_VALUE_0: "0", GIT_CONFIG_KEY_1: "maintenance.auto", GIT_CONFIG_VALUE_1: "false", LC_ALL: "C", GIT_AUTHOR_NAME: "spk", GIT_AUTHOR_EMAIL: "spk@example.invalid", GIT_COMMITTER_NAME: "spk", GIT_COMMITTER_EMAIL: "spk@example.invalid" };

async function git(cwd, args, extra = {}) {
  const { stdout } = await run("git", args, { cwd, env: { ...env, ...extra }, maxBuffer: 1 << 28 });
  return stdout;
}
const rnd = (n) => Math.floor(Math.random() * n);
const id = (i) => `ba-${String(i).padStart(5, "0")}`;
const histPath = (i) => `art/${id(i)}/history.jsonl`;
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]; };
const ms = (x) => Math.round(x);

function entry(prevText, fields) {
  const last = prevText.trimEnd().split("\n").at(-1);
  const seq = prevText.trimEnd().split("\n").length + 1;
  return JSON.stringify({ seq, at: new Date().toISOString(), ...fields, prev: sha256(last) });
}

// ---------- setup: a 10,000-artifact repository on a bare "host" ----------
async function setup() {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const seed = join(dir, "seed");
  await git(dir, ["init", "-q", "--bare", "-b", "main", "host.git"]);
  await git(dir, ["init", "-q", "-b", "main", seed]);
  writeFileSync(join(seed, ".gitattributes"), "**/history.jsonl merge=specgait-history\n");
  for (let i = 0; i < N; i++) {
    const folder = join(seed, "art", id(i));
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "v1.md"), `---\nid: ${id(i)}\nversion: 1\n---\n\nGiven a thing, when it happens, then it is recorded.\n`);
    const created = JSON.stringify({ seq: 1, at: "2026-12-01T09:00:00Z", actor: "owner", kind: "user", action: "created", version: 1, prev: null });
    const submitted = entry(`${created}\n`, { actor: "owner", kind: "user", action: "submitted", version: 1 });
    writeFileSync(join(folder, "history.jsonl"), `${created}\n${submitted}\n`);
  }
  await git(seed, ["add", "-A"]);
  await git(seed, ["commit", "-q", "-m", "seed"]);
  await git(seed, ["push", "-q", join(dir, "host.git"), "main"]);
  for (const name of ["server", "dev"]) {
    await git(dir, ["clone", "-q", "--no-checkout", join(dir, "host.git"), name]);
  }
  rmSync(seed, { recursive: true, force: true });
}

// ---------- the single writer: append lines to files on a ref, without a working tree ----------
// On a rejected push it fetches and re-applies its appends to the new tip (no merge needed),
// so every entry's prev is computed against what is really on the host.
class Writer {
  constructor(cwd, name) { this.cwd = cwd; this.name = name; this.index = join(dir, `${name}.index`); this.retries = 0; }
  async tip(ref) { return (await git(this.cwd, ["rev-parse", `refs/remotes/origin/${ref}`])).trim(); }
  async fetch(ref) { await git(this.cwd, ["fetch", "-q", "origin", `+refs/heads/${ref}:refs/remotes/origin/${ref}`]); }
  async read(rev, path) { return git(this.cwd, ["cat-file", "blob", `${rev}:${path}`]); }
  // appends: [{ path, make(text) -> line }]
  // A fixed number of git processes per commit, however many files change: one batch read, one batch
  // object write, one index update (the first run of this spike spawned three processes per file).
  async build(ref, appends, message, slot = 0) {
    const base = await this.tip(ref);
    const ix = { GIT_INDEX_FILE: `${this.index}.${slot}` };
    await git(this.cwd, ["read-tree", base], ix);
    const paths = [...new Set(appends.map((a) => a.path))];
    const current = await catBatch(this.cwd, paths.map((p) => `${base}:${p}`));
    const byPath = new Map(paths.map((p, i) => [p, current[i]]));
    for (const a of appends) {
      const text = byPath.get(a.path);
      byPath.set(a.path, `${text}${a.make(text)}\n`);
    }
    const tmp = join(dir, `${this.name}.blobs.${slot}`);
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp);
    const files = paths.map((p, i) => { const f = join(tmp, String(i)); writeFileSync(f, byPath.get(p)); return f; });
    const shas = (await pipe(this.cwd, ["hash-object", "-w", "--stdin-paths"], `${files.join("\n")}\n`)).trim().split("\n");
    await pipe(this.cwd, ["update-index", "--index-info"], `${paths.map((p, i) => `100644 ${shas[i]}\t${p}`).join("\n")}\n`, ix);
    const tree = (await git(this.cwd, ["write-tree"], ix)).trim();
    const sha = (await git(this.cwd, ["commit-tree", tree, "-p", base, "-m", message])).trim();
    return { ref, base, sha };
  }
  // One write: a commit per ref, then one atomic push with a lease on every ref. If anyone else moved a ref,
  // nothing is pushed; the writer fetches and rebuilds its appends on the new tips.
  async commitMany(work, message) {
    for (;;) {
      // Refs are built in parallel, up to 8 at a time, each with its own temporary index.
      const entries = [...work];
      const built = new Array(entries.length);
      let next = 0;
      await Promise.all(Array.from({ length: Math.min(8, entries.length) }, async (_, slot) => {
        while (next < entries.length) { const i = next++; built[i] = await this.build(entries[i][0], entries[i][1], message, slot); }
      }));
      const leases = built.map((c) => `--force-with-lease=refs/heads/${c.ref}:${c.base}`);
      try {
        await git(this.cwd, ["push", "-q", "--atomic", ...leases, "origin", ...built.map((c) => `${c.sha}:refs/heads/${c.ref}`)]);
        for (const c of built) await git(this.cwd, ["update-ref", `refs/remotes/origin/${c.ref}`, c.sha]);
        return built;
      } catch {
        this.retries++;
        for (const [ref] of work) await this.fetch(ref);
      }
    }
  }
  commit(ref, appends, message) { return this.commitMany(new Map([[ref, appends]]), message); }
}

// A queue drained by one loop: one write at a time, every waiting outcome in one commit.
function writeQueue(writer, refOf) {
  const waiting = [];
  let busy = false;
  const latencies = [];
  async function drain() {
    if (busy) return;
    busy = true;
    while (waiting.length > 0) {
      const batch = waiting.splice(0);
      const byRef = new Map();
      for (const o of batch) byRef.set(refOf(o), [...(byRef.get(refOf(o)) ?? []), o]);
      const work = new Map([...byRef].map(([ref, items]) => [ref, items.flatMap((o) => o.appends)]));
      await writer.commitMany(work, `record ${batch.length} outcome(s)`);
      const done = performance.now();
      for (const o of batch) latencies.push(done - o.at);
    }
    busy = false;
  }
  return { add(o) { o.at = performance.now(); waiting.push(o); return drain(); }, latencies, idle: () => new Promise((ok) => { const t = setInterval(() => { if (!busy && waiting.length === 0) { clearInterval(t); ok(); } }, 20); }) };
}

// ---------- S1: idea A, outcomes on the default branch ----------
async function s1(server, dev) {
  // Reviewed artifacts are 0..999 (locked while proposed); the developer works on 5000..5999.
  const reviewedPool = Array.from({ length: 1000 }, (_, i) => i);
  const tokens = [];
  const q = writeQueue(server, () => "main");
  const pending = [];
  for (let r = 0; r < REVIEWERS; r++) {
    for (let k = 0; k < PER_REVIEWER; k++) {
      const target = reviewedPool.splice(rnd(reviewedPool.length), 1)[0];
      const token = `r${r}-o${k}`;
      tokens.push(token);
      // An approval also marks 0 to 10 dependents stale (ST-001-005); dependents are anywhere in 1000..9999.
      const dependents = Array.from({ length: rnd(11) }, () => 1000 + rnd(N - 1000));
      const appends = [
        { path: histPath(target), make: (t) => entry(t, { actor: `reviewer-${r}`, kind: "user", action: "approved", version: 1, role: "business-user", token }) },
        ...[...new Set(dependents)].map((d) => ({ path: histPath(d), make: (t) => entry(t, { actor: "specgait", kind: "system", action: "marked_stale", version: 1, cause: id(target), token }) })),
      ];
      pending.push(new Promise((ok) => setTimeout(() => ok(q.add({ appends })), rnd(WINDOW_MS))));
    }
  }
  // The developer merges a change to main about every 1.5 s during the window.
  let devPushes = 0;
  const devLoop = (async () => {
    const end = performance.now() + WINDOW_MS;
    while (performance.now() < end) {
      await new Promise((ok) => setTimeout(ok, 1000 + rnd(1000)));
      await dev.fetch("main");
      const a = 5000 + rnd(1000);
      await dev.commit("main", [{ path: histPath(a), make: (t) => entry(t, { actor: "dev", kind: "user", action: "saved", version: 2 }) }], "developer change");
      devPushes++;
    }
  })();
  const t0 = performance.now();
  await Promise.all(pending);
  await devLoop;
  await q.idle();
  const wall = performance.now() - t0;

  // Check: every outcome exactly once, every history chain intact.
  await server.fetch("main");
  const tip = await server.tip("main");
  const files = (await git(server.cwd, ["ls-tree", "-r", "--name-only", tip, "art/"])).split("\n").filter((p) => p.endsWith("history.jsonl"));
  const batch = await catBatch(server.cwd, files.map((p) => `${tip}:${p}`));
  let broken = 0;
  const seen = new Map();
  for (const text of batch) {
    if (brokenLine(text) !== undefined) broken++;
    for (const line of text.split("\n")) {
      const m = line.match(/"action":"approved".*"token":"([^"]+)"/);
      if (m) seen.set(m[1], (seen.get(m[1]) ?? 0) + 1);
    }
  }
  const lost = tokens.filter((t) => !seen.has(t)).length;
  const duplicated = [...seen.values()].filter((c) => c > 1).length;
  return { outcomes: tokens.length, reviewers: REVIEWERS, windowSeconds: WINDOW_MS / 1000, wallSeconds: +(wall / 1000).toFixed(1), devPushes, serverRetries: server.retries, commits: Number((await git(server.cwd, ["rev-list", "--count", tip])).trim()) - 1, lost, duplicated, brokenChains: broken, historyFilesChecked: files.length, latencyMs: { p50: ms(pct(q.latencies, 50)), p95: ms(pct(q.latencies, 95)), max: ms(Math.max(...q.latencies)) } };
}

function pipe(cwd, args, input, extra = {}) {
  return new Promise((ok, fail) => {
    const child = execFile("git", args, { cwd, env: { ...env, ...extra }, maxBuffer: 1 << 28 }, (e, so) => (e ? fail(e) : ok(so)));
    child.stdin.end(input);
  });
}

async function catBatch(cwd, specs) {
  return new Promise((ok, fail) => {
    const child = execFile("git", ["cat-file", "--batch"], { cwd, env, maxBuffer: 1 << 30, encoding: "buffer" }, (e, so) => {
      if (e) return fail(e);
      const out = [];
      let pos = 0;
      while (pos < so.length) {
        const nl = so.indexOf(10, pos);
        const size = Number(so.subarray(pos, nl).toString().split(" ")[2]);
        out.push(so.subarray(nl + 1, nl + 1 + size).toString());
        pos = nl + 1 + size + 1;
      }
      ok(out);
    });
    child.stdin.end(`${specs.join("\n")}\n`);
  });
}

// ---------- S2: open pull requests that GitHub's merge button would refuse ----------
async function makePrBranches(dev) {
  const base = await dev.tip("main");
  for (let p = 0; p < OPEN_PRS; p++) {
    const touched = Array.from({ length: 1 + rnd(3) }, () => 6000 + rnd(N - 6000));
    await git(dev.cwd, ["update-ref", "refs/remotes/origin/main", base]);
    const branch = `pr-${p}`;
    await git(dev.cwd, ["push", "-q", "origin", `${base}:refs/heads/${branch}`]);
    await dev.fetch(branch);
    await dev.commit(branch, [...new Set(touched)].map((a) => ({ path: histPath(a), make: (t) => entry(t, { actor: "owner", kind: "user", action: "saved", version: 2 }) })), "new version");
  }
  await dev.fetch("main");
}
async function s2(dev) {
  await git(dev.cwd, ["fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*"]);
  let conflictsPlain = 0;
  let conflictsDriver = 0;
  const conflicted = [];
  for (let p = 0; p < OPEN_PRS; p++) {
    const args = ["merge-tree", "--write-tree", "--name-only", "refs/remotes/origin/main", `refs/remotes/origin/pr-${p}`];
    // Without the driver, as GitHub's merge button does.
    const plain = await run("git", args, { cwd: dev.cwd, env }).then(() => false, () => true);
    if (plain) { conflictsPlain++; conflicted.push(p); }
    const withDriver = await run("git", ["--attr-source=refs/remotes/origin/main", "-c", `merge.specgait-history.driver=node ${DRIVER} %O %A %B`, ...args], { cwd: dev.cwd, env }).then(() => false, () => true);
    if (withDriver) conflictsDriver++;
  }
  return { openPullRequests: OPEN_PRS, refusedByMergeButton: conflictsPlain, conflictsWithSpecgaitDriver: conflictsDriver };
}

// ---------- S3 and S4: idea B, review branches ----------
async function makeReviewBranches(dev) {
  const base = await dev.tip("main");
  const branches = [];
  for (let b = 0; b < REVIEW_BRANCHES; b++) {
    const branch = `review/${b}`;
    await git(dev.cwd, ["push", "-q", "origin", `${base}:refs/heads/${branch}`]);
    await dev.fetch(branch);
    const touched = [...new Set(Array.from({ length: 1 + rnd(5) }, () => 2000 + rnd(3000)))];
    await dev.commit(branch, touched.map((a) => ({ path: histPath(a), make: (t) => entry(t, { actor: "owner", kind: "user", action: "submitted", version: 2 }) })), "submit for review");
    branches.push({ branch, touched });
  }
  return branches;
}
async function s3(server) {
  const t0 = performance.now();
  await git(server.cwd, ["fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*"]);
  const fetched = performance.now();
  const refs = (await git(server.cwd, ["for-each-ref", "--format=%(refname)", "refs/remotes/origin/review/"])).split("\n").filter(Boolean);
  const items = [];
  const one = async (ref) => {
    const changed = (await git(server.cwd, ["diff", "--name-only", `refs/remotes/origin/main...${ref}`, "--", "art/"])).split("\n").filter((p) => p.endsWith("history.jsonl"));
    const texts = await catBatch(server.cwd, changed.map((p) => `${ref}:${p}`));
    texts.forEach((t, i) => { if (t.trimEnd().split("\n").at(-1).includes('"submitted"')) items.push({ ref, path: changed[i] }); });
  };
  const todo = [...refs];
  await Promise.all(Array.from({ length: 8 }, async () => { while (todo.length > 0) await one(todo.pop()); }));
  const done = performance.now();
  // Incremental: after a fetch, only branches whose tip moved are read again (here: one branch).
  const t1 = performance.now();
  await git(server.cwd, ["fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*"]);
  await one(refs[0]);
  const incremental = performance.now() - t1;
  return { reviewBranches: refs.length, itemsWaiting: items.length, fetchMs: ms(fetched - t0), buildQueueMs: ms(done - fetched), coldTotalMs: ms(done - t0), refreshOneBranchMs: ms(incremental) };
}
async function s4(server, branches) {
  const q = writeQueue(server, (o) => o.ref);
  const pending = [];
  let n = 0;
  for (const { branch, touched } of branches) {
    for (const a of touched) {
      n++;
      pending.push(new Promise((ok) => setTimeout(() => ok(q.add({ ref: branch, appends: [{ path: histPath(a), make: (t) => entry(t, { actor: `reviewer-${rnd(REVIEWERS)}`, kind: "user", action: "approved", version: 2 }) }] })), rnd(WINDOW_MS))));
    }
  }
  for (const { branch } of branches) await server.fetch(branch);
  await Promise.all(pending);
  await q.idle();
  // Check: every outcome exactly once on its branch, every touched chain intact.
  let found = 0;
  let broken = 0;
  for (const { branch, touched } of branches) {
    await server.fetch(branch);
    const texts = await catBatch(server.cwd, touched.map((a) => `refs/remotes/origin/${branch}:${histPath(a)}`));
    for (const t of texts) {
      if (brokenLine(t) !== undefined) broken++;
      found += t.split("\n").filter((l) => l.includes('"action":"approved","version":2')).length;
    }
  }
  return { outcomes: n, onBranches: branches.length, found, brokenChains: broken, latencyMs: { p50: ms(pct(q.latencies, 50)), p95: ms(pct(q.latencies, 95)), max: ms(Math.max(...q.latencies)) } };
}

// ---------- main ----------
const t = performance.now();
await setup();
const setupSeconds = +((performance.now() - t) / 1000).toFixed(1);
const server = new Writer(join(dir, "server"), "server");
const dev = new Writer(join(dir, "dev"), "dev");
await server.fetch("main");
await dev.fetch("main");
await makePrBranches(dev);
const results = { git: (await git(dir, ["--version"])).trim(), node: process.version, artifacts: N, setupSeconds };
results.S1 = await s1(server, dev);
results.S2 = await s2(dev);
const branches = await makeReviewBranches(dev);
results.S3 = await s3(server);
results.S4 = await s4(server, branches);
console.log(JSON.stringify(results, null, 2));
