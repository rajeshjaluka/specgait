// SPK-001: can a file-based artifact graph meet NFR-003 and NFR-004?
// Usage: node bench.mjs <data-dir> [artifacts=10000] [links=50000]
// Generates a synthetic graph of Markdown files with front-matter headers,
// then measures load (with content hashes), stale propagation, traces and
// writing stale status back to files. No dependencies.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { performance } from "node:perf_hooks";

const dir = process.argv[2];
const N = Number(process.argv[3] ?? 10000);
const L = Number(process.argv[4] ?? 50000);
const STALE_LINKS = new Set(["derives_from", "verifies", "implements", "governed_by"]);

// ---------- generate ----------
function rnd(n) { return Math.floor(Math.random() * n); }
function generate() {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const mix = [["FND", 0.001], ["EP", 0.01], ["ST", 0.09], ["BA", 0.4], ["ADR", 0.02], ["EV", 0.3], ["INC", 0.179]];
  const ids = {}; const all = [];
  for (const [t, f] of mix) { ids[t] = []; const c = Math.max(1, Math.round(N * f)); for (let i = 1; i <= c; i++) { const id = `${t}-${String(i).padStart(5, "0")}`; ids[t].push(id); all.push([id, t]); } }
  const links = new Map(all.map(([id]) => [id, { derives_from: [], verifies: [], implements: [], governed_by: [] }]));
  let count = 0;
  const add = (from, type, to) => { const l = links.get(from)[type]; if (!l.includes(to)) { l.push(to); count++; } };
  // one parent each (tree backbone)
  for (const s of ids.ST) add(s, "derives_from", ids.EP[rnd(ids.EP.length)]);
  for (const b of ids.BA) add(b, "derives_from", ids.ST[rnd(ids.ST.length)]);
  for (const a of ids.ADR) add(a, "derives_from", ids.BA[rnd(ids.BA.length)]);
  for (const e of ids.EP) add(e, "governed_by", ids.FND[rnd(ids.FND.length)]);
  // fill the rest of the link budget with verifies / implements / governed_by
  while (count < L) {
    const r = Math.random();
    if (r < 0.45) add(ids.EV[rnd(ids.EV.length)], "verifies", ids.BA[rnd(ids.BA.length)]);
    else if (r < 0.9) add(ids.INC[rnd(ids.INC.length)], "implements", ids.BA[rnd(ids.BA.length)]);
    else add(ids.INC[rnd(ids.INC.length)], "governed_by", ids.FND[rnd(ids.FND.length)]);
  }
  for (const [id, t] of all) {
    const l = links.get(id);
    const hdr = [`---`, `id: ${id}`, `type: ${t}`, `title: Synthetic ${id}`, `version: 1`, `status: approved`, `owner: bench`,
      ...Object.entries(l).filter(([, v]) => v.length).map(([k, v]) => `${k}: [${v.join(", ")}]`), `---`, ``,
      `# ${id}`, ``, `Body text for ${id}. `.repeat(20)].join("\n");
    writeFileSync(join(dir, `${id.toLowerCase()}.md`), hdr);
  }
  return { artifacts: all.length, links: count, fnd: ids.FND[0], ep: ids.EP[0], inc: ids.INC[0] };
}

// ---------- load ----------
function load() {
  const nodes = new Map(); const dependents = new Map(); // target -> [{from, type}]
  for (const f of readdirSync(dir)) {
    const text = readFileSync(join(dir, f), "utf8");
    const hash = createHash("sha256").update(text).digest("hex");
    const m = text.match(/^---\n([\s\S]*?)\n---/);
    const h = {}; for (const line of m[1].split("\n")) { const i = line.indexOf(": "); h[line.slice(0, i)] = line.slice(i + 2); }
    const up = [];
    for (const k of STALE_LINKS) if (h[k]) for (const to of h[k].slice(1, -1).split(", ")) { up.push([k, to]); if (!dependents.has(to)) dependents.set(to, []); dependents.get(to).push([h.id, k]); }
    nodes.set(h.id, { file: f, status: h.status, up, hash });
  }
  return { nodes, dependents };
}

// ---------- operations ----------
function propagate(g, start) { // BFS over dependents; returns map id -> path
  const path = new Map([[start, [start]]]); const q = [start];
  while (q.length) { const cur = q.shift(); for (const [dep] of g.dependents.get(cur) ?? []) if (!path.has(dep)) { path.set(dep, [...path.get(cur), dep]); q.push(dep); } }
  path.delete(start); return path;
}
function upstream(g, start) { // every chain to a root
  const chains = []; const walk = (id, chain) => { const n = g.nodes.get(id); if (!n || n.up.length === 0) { chains.push(chain); return; } for (const [, to] of n.up) walk(to, [...chain, to]); };
  walk(start, [start]); return chains;
}
function writeStale(g, ids) {
  for (const id of ids) { const n = g.nodes.get(id); const p = join(dir, n.file); writeFileSync(p, readFileSync(p, "utf8").replace("status: approved", "status: stale")); }
}
const t = (fn) => { const s = performance.now(); const r = fn(); return [r, performance.now() - s]; };

const info = generate();
const results = [];
for (let run = 1; run <= 3; run++) {
  const [g, tLoad] = t(load);
  const [stF, tStaleF] = t(() => propagate(g, info.fnd));
  const [stE, tStaleE] = t(() => propagate(g, info.ep));
  const [down, tDown] = t(() => propagate(g, info.fnd));
  const [up, tUp] = t(() => upstream(g, info.inc));
  const [, tWrite] = run === 3 ? t(() => writeStale(g, stF.keys())) : [null, 0];
  results.push({ run, load_ms: tLoad, stale_from_foundation_ms: tStaleF, stale_count_foundation: stF.size, stale_from_epic_ms: tStaleE, stale_count_epic: stE.size,
    downstream_trace_ms: tDown, upstream_trace_ms: tUp, upstream_chains: up.length, write_stale_status_ms: tWrite });
}
console.log(JSON.stringify({ node: process.version, ...info, results }, null, 2));
