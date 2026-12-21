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

// Since the flat IDs of EP-004 (OQ-027, OQ-028), stories, assertions and evals live in type folders, so an
// item's epic is found through its links: assertion to story (derives_from) to epic, and eval to assertion (verifies).
const header = (file: string) => readFileSync(join(ROOT, file), "utf8").split("---")[1] ?? "";
const field = (text: string, name: string) =>
  (new RegExp(`^${name}: \\[?([^\\]\\n]*)\\]?$`, "m").exec(text)?.[1] ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const status = (text: string) => /^status: (\w+)$/m.exec(text)?.[1];
const items = (dir: string, re: RegExp) =>
  readdirSync(join(ROOT, dir))
    .filter((n) => re.test(n))
    .map((n) => {
      const text = header(join(dir, n));
      return { id: n.match(re)?.[1]?.toUpperCase() ?? "", text, active: status(text) !== "parked" };
    });
const storyEpic = new Map(items("stories", /^(st-\d{3,})-/).map((s) => [s.id, field(s.text, "derives_from")]));
const allAssertions = items("assertions", /^(ba-\d{3,})-/);
const assertionEpics = new Map(
  allAssertions.map((a) => [a.id, field(a.text, "derives_from").flatMap((st) => storyEpic.get(st) ?? [])]),
);
const inEpic = (epic: string) => (a: { id: string }) => assertionEpics.get(a.id)?.includes(epic) ?? false;
const allEvals = items("evals", /^(ev-\d{3,})-/);
const evalIn = (epic: string) => (e: { text: string }) =>
  field(e.text, "verifies").some((ba) => assertionEpics.get(ba)?.includes(epic));
const assertions = allAssertions.filter(inEpic("EP-001")).map((a) => a.id);
const evals = [
  ...allEvals.filter(evalIn("EP-001")).map((e) => e.id),
  ...allEvals.filter((e) => e.active && evalIn("EP-003")(e) && !evalIn("EP-001")(e)).map((e) => e.id),
];
const ep003Assertions = allAssertions.filter((a) => a.active && inEpic("EP-003")(a)).map((a) => a.id);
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

const missing = [
  ...assertions.filter((id) => !named(id)),
  ...ep003Assertions.filter((id) => !named(id)),
  ...evals.filter((id) => !named(id)),
  ...threats.filter((id) => !named(id) && !reviewed.includes(id)),
  ...commands.filter((c) => !titles.some((t) => t.includes(c.replace("CLI ", "")) && t.startsWith("CLI "))),
];

console.log(
  `Coverage: ${assertions.length + ep003Assertions.length} assertions, ${evals.length} evals, ${threats.length} threats (${reviewed.length} by review), ${commands.length} commands, ${titles.length} tests.`,
);
if (missing.length > 0) {
  console.error(`Not covered: ${missing.join(", ")}`);
  process.exit(1);
}
console.log("Every item has a test.");
