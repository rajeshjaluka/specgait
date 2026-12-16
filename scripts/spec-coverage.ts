// Fails unless every Behavioral Assertion, seed eval, DS-004 threat and DS-002 command is named by a test title,
// or (for threats) listed as checked by review in DS-006. Sprint 002 (DS-010) adds EP-003: its active assertions
// and evals, the DS-009 threats and the DS-008 commands. A pending test counts as named. Run with `pnpm coverage:spec`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === "node_modules") return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const tests = walk(join(ROOT, "packages"))
  .filter((f) => f.endsWith(".test.ts"))
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");
const titles = [...tests.matchAll(/\b(?:it|pending)\(\s*"([^"]+)"/g)].map((m) => m[1] ?? "");
const named = (id: string) => titles.some((t) => t.startsWith(`${id} `));

const ids = (dir: string, re: RegExp) =>
  readdirSync(join(ROOT, dir))
    .map((n) => n.match(re)?.[1]?.toUpperCase())
    .filter((x): x is string => Boolean(x));

const assertions = readdirSync(join(ROOT, "epics")).flatMap((epic) => {
  const dir = join("epics", epic, "assertions");
  try {
    return ids(dir, /^(ba-\d{3}-\d{3}-\d{3})/);
  } catch {
    return [];
  }
});
const status = (file: string) => /^status: (\w+)$/m.exec(readFileSync(file, "utf8"))?.[1];
const active = (dir: string, re: RegExp) =>
  readdirSync(join(ROOT, dir))
    .filter((n) => re.test(n) && status(join(ROOT, dir, n)) !== "parked")
    .map((n) => n.match(re)?.[1]?.toUpperCase() ?? "");
const evals = [...ids("epics/ep-001/evals", /^(ev-\d{3})/), ...active("epics/ep-003/evals", /^(ev-\d{3})/)];
const ep003Assertions = active("epics/ep-003/assertions", /^(ba-\d{3}-\d{3}-\d{3})/);
const threats = [
  ...read("designs/ds-004-ep-001-threat-model.md").matchAll(/^\| (T-\d+) \|/gm),
  ...read("designs/ds-009-ep-003-architecture.md").matchAll(/^\| (T-\d+) \|/gm),
].map((m) => m[1] ?? "");
let reviewed: string[] = [];
try {
  reviewed = [...read("designs/ds-006-sprint-001-test-baseline.md").matchAll(/^\| (T-\d+) \| Checked by review/gm)].map(
    (m) => m[1] ?? "",
  );
} catch {}
const commands = [
  ...[...read("designs/ds-002-ep-001-contract.md").matchAll(/^\| `specgait ([a-z-]+)/gm)].map((m) => `CLI ${m[1]}`),
  ...[...read("designs/ds-008-ep-003-command-contract.md").matchAll(/^\| `specgait ([a-z-]+(?: [a-z][a-z-]*)?)/gm)].map(
    (m) => `CLI ${m[1]}`,
  ),
];

const scope = (epic: string) => (id: string) => id.startsWith(`BA-${epic}-`);
const missing = [
  ...assertions.filter(scope("001")).filter((id) => !named(id)),
  ...ep003Assertions.filter((id) => !named(id)),
  ...evals.filter((id) => !named(id)),
  ...threats.filter((id) => !named(id) && !reviewed.includes(id)),
  ...commands.filter((c) => !titles.some((t) => t.includes(c.replace("CLI ", "")) && t.startsWith("CLI "))),
];

console.log(
  `Coverage: ${assertions.filter(scope("001")).length + ep003Assertions.length} assertions, ${evals.length} evals, ${threats.length} threats (${reviewed.length} by review), ${commands.length} commands, ${titles.length} tests.`,
);
if (missing.length > 0) {
  console.error(`Not covered: ${missing.join(", ")}`);
  process.exit(1);
}
console.log("Every item has a test.");
