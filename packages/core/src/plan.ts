// Sprint planning (ST-003-004, DS-008 §2-3): propose one increment per grouping unit in build order, let a person
// edit plan.yaml, check it again, and save it as INC drafts.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { implementedByMerged } from "./increments.ts";
import type { Snapshot } from "./repo.ts";
import { parseYaml } from "./safe-yaml.ts";
import { type ArtifactState, latest } from "./state.ts";
import { type ArtifactStatus, type PlanEntry, type PlanResult, SpecGaitError } from "./types.ts";

type Problem = PlanResult["problems"][number];

export interface PlanFile {
  sprint: string;
  grouping: string;
  leftOut: { id: string; status: ArtifactStatus }[];
  entries: (PlanEntry & { branch?: string })[];
  buildOrder: [string, string][];
}

const derivesFrom = (s: ArtifactState, id: string) => s.links.some((l) => l.type === "derives_from" && l.target === id);
const all = (snap: Snapshot) => [...snap.artifacts.values()];

/** The sprint scope's stories: those deriving from its epics, not yet delivered by a merged increment. */
function storiesInScope(snap: Snapshot, sprint: ArtifactState): ArtifactState[] {
  const epics = sprint.links.filter((l) => l.type === "derives_from").map((l) => l.target);
  return all(snap)
    .filter((s) => s.type === "story" && epics.some((e) => derivesFrom(s, e)) && !implementedByMerged(snap, s.id))
    .sort((a, b) => a.id.localeCompare(b.id));
}

const assertionsOf = (snap: Snapshot, story: string) =>
  all(snap)
    .filter((s) => s.type === "assertion" && derivesFrom(s, story))
    .sort((a, b) => a.id.localeCompare(b.id));

/** What an item covers: a story covers its assertions, an epic its stories and their assertions. */
function covers(snap: Snapshot, item: string): string[] {
  const state = snap.artifacts.get(item);
  if (!state) return [item];
  if (state.type === "epic") {
    const stories = all(snap).filter((s) => s.type === "story" && derivesFrom(s, item));
    return [item, ...stories.flatMap((s) => covers(snap, s.id))];
  }
  if (state.type === "story") return [item, ...assertionsOf(snap, item).map((a) => a.id)];
  return [item];
}

/** Edges between entries: "a before b" when something in b derives from something in a, plus build_order pairs. */
function edges(snap: Snapshot, entries: PlanEntry[], buildOrder: [string, string][]): [number, number][] {
  const owner = new Map<string, number>();
  entries.forEach((e, i) => {
    for (const item of e.items) for (const id of covers(snap, item)) if (!owner.has(id)) owner.set(id, i);
  });
  const found: [number, number][] = [];
  const add = (a: number | undefined, b: number | undefined) => {
    if (a === undefined || b === undefined || a === b) return;
    if (!found.some(([x, y]) => x === a && y === b)) found.push([a, b]);
  };
  for (const [id, i] of owner)
    for (const l of snap.artifacts.get(id)?.links ?? []) if (l.type === "derives_from") add(owner.get(l.target), i);
  for (const [before, after] of buildOrder) add(owner.get(before), owner.get(after));
  return found;
}

/** A cycle among entries, as entry indexes from the first entry in plan order that is on one. */
function findCycle(count: number, links: [number, number][]): number[] | undefined {
  const next = (n: number) => links.filter(([a]) => a === n).map(([, b]) => b);
  for (let start = 0; start < count; start++) {
    const path = [start];
    const walk = (n: number): number[] | undefined => {
      for (const m of next(n)) {
        if (m === start) return [...path, m];
        if (path.includes(m)) continue;
        path.push(m);
        const hit = walk(m);
        if (hit) return hit;
        path.pop();
      }
      return undefined;
    };
    const cycle = walk(start);
    if (cycle) return cycle;
  }
  return undefined;
}

/** Orders entries so each comes after what it needs; keeps the proposed order where nothing forces a change. */
function buildOrder(count: number, links: [number, number][]): number[] | undefined {
  const done: number[] = [];
  while (done.length < count) {
    const ready = [...Array(count).keys()].find(
      (i) => !done.includes(i) && links.every(([a, b]) => b !== i || done.includes(a)),
    );
    if (ready === undefined) return undefined;
    done.push(ready);
  }
  return done;
}

const label = (e: PlanEntry) => e.items[0] ?? "";

/** Checks a plan: every ready item once, a buildable order and no cycle (BA-003-004-003, EV-041). */
export function checkPlan(snap: Snapshot, sprint: ArtifactState, plan: PlanFile): Problem[] {
  const problems: Problem[] = [];
  const seen = new Map<string, number>();
  plan.entries.forEach((entry, i) => {
    for (const item of entry.items) {
      if (!snap.artifacts.has(item)) {
        problems.push({ rule: "item_missing", items: [item] });
        continue;
      }
      const state = snap.get(item);
      const units = state.type === "epic" ? covers(snap, item).filter((id) => snap.get(id).type === "story") : [item];
      for (const unit of units) {
        if (seen.has(unit) && seen.get(unit) !== i) {
          if (!problems.some((p) => p.rule === "item_twice" && p.items[0] === unit))
            problems.push({ rule: "item_twice", items: [unit] });
        } else seen.set(unit, i);
      }
    }
  });
  const planned = new Set(plan.entries.flatMap((e) => e.items.flatMap((item) => covers(snap, item))));
  for (const story of storiesInScope(snap, sprint))
    if (latest(story).status === "approved" && !covers(snap, story.id).some((id) => planned.has(id)))
      problems.push({ rule: "item_missing", items: [story.id] });
  const links = edges(snap, plan.entries, plan.buildOrder);
  const cycle = findCycle(plan.entries.length, links);
  if (cycle) problems.push({ rule: "cycle", items: cycle.map((i) => label(plan.entries[i] as PlanEntry)) });
  else
    for (const [a, b] of links)
      if (a > b)
        problems.push({
          rule: "order",
          items: [label(plan.entries[b] as PlanEntry), label(plan.entries[a] as PlanEntry)],
        });
  return problems;
}

/** One entry per grouping unit, in build order, and what is left out (BA-003-004-001, -002, -004). */
export function proposePlan(snap: Snapshot, sprint: ArtifactState): PlanFile {
  const grouping = snap.workflow.settings().default;
  const stories = storiesInScope(snap, sprint);
  const leftOut = stories
    .filter((s) => latest(s).status !== "approved")
    .map((s) => ({ id: s.id, status: latest(s).status }));
  const ready = stories.filter((s) => latest(s).status === "approved");
  let entries: PlanEntry[];
  if (grouping === "epic") {
    const epics = [
      ...new Set(ready.flatMap((s) => s.links.filter((l) => l.type === "derives_from").map((l) => l.target))),
    ]
      .filter((id) => snap.artifacts.get(id)?.type === "epic")
      .sort();
    entries = epics.map((epic) => ({ items: [epic] }));
  } else if (grouping === "assertion") {
    entries = ready.flatMap((s) =>
      assertionsOf(snap, s.id)
        .filter((a) => latest(a).status === "approved")
        .map((a) => ({ items: [a.id] })),
    );
  } else entries = ready.map((s) => ({ items: [s.id] }));
  const order = buildOrder(entries.length, edges(snap, entries, []));
  const ordered = order ? order.map((i) => entries[i] as PlanEntry) : entries;
  return { sprint: sprint.id, grouping, leftOut, entries: ordered, buildOrder: [] };
}

export function planPath(sprint: ArtifactState): string {
  return join(dirname(sprint.stored.folder), "plan.yaml");
}

export function writePlan(path: string, plan: PlanFile): void {
  const list = (ids: string[]) => `[${ids.join(", ")}]`;
  const lines = [
    `# Increment plan for ${plan.sprint} (specgait increment plan). Edit freely: move items between entries,`,
    "# reorder entries, add split: N to an entry, or add build_order pairs [before, after].",
    "# Then run specgait increment plan --check, and --save to create the INC drafts.",
    `sprint: ${plan.sprint}`,
    `grouping: ${plan.grouping}`,
    "left_out:",
    ...plan.leftOut.map((l) => `- { id: ${l.id}, status: ${l.status} }`),
    "increments:",
    ...plan.entries.map((e) => `- items: ${list(e.items)}`),
  ];
  writeFileSync(path, `${lines.join("\n")}\n`);
}

export function readPlan(path: string): PlanFile {
  if (!existsSync(path))
    throw new SpecGaitError("not_found", `${path} not found; run specgait increment plan first`, [
      { path: "plan", rule: "exists" },
    ]);
  const raw = (parseYaml(readFileSync(path, "utf8"), path) ?? {}) as Record<string, unknown>;
  const asIds = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
  const entries = (Array.isArray(raw.increments) ? raw.increments : []).map((e: Record<string, unknown>) => ({
    items: asIds(e?.items),
    ...(typeof e?.split === "number" ? { split: e.split } : {}),
    ...(typeof e?.branch === "string" ? { branch: e.branch } : {}),
  }));
  const buildOrder = (Array.isArray(raw.build_order) ? raw.build_order : [])
    .map(asIds)
    .filter((p) => p.length === 2) as [string, string][];
  const leftOut = (Array.isArray(raw.left_out) ? raw.left_out : []).map((l: Record<string, unknown>) => ({
    id: String(l?.id),
    status: String(l?.status) as ArtifactStatus,
  }));
  return { sprint: String(raw.sprint ?? ""), grouping: String(raw.grouping ?? ""), leftOut, entries, buildOrder };
}
