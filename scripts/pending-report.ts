// Pending tests (owner's choice, Dec 16, 2026, DS-010): tests written before their code stay pending until the
// build pull request for their story turns them on. This lists every pending test by story and fails if:
// - a test is pending outside an EP-003 story block (Sprint 001 tests must never be skipped, L-006);
// - any test failed or did not load;
// - with --sprint-end, any test is still pending (a gap in coverage).
// Run with `pnpm test:pending` (CI) or `pnpm test:pending --sprint-end`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const out = join(tmpdir(), "specgait-pending.json");
try {
  execFileSync(
    "pnpm",
    [
      "exec",
      "vitest",
      "run",
      "--exclude",
      "packages/core/test/performance.test.ts",
      "--reporter=json",
      `--outputFile=${out}`,
    ],
    { stdio: "inherit" },
  );
} catch {
  // Checked below from the report.
}
interface Result {
  title: string;
  ancestorTitles: string[];
  status: string;
}
const report = JSON.parse(readFileSync(out, "utf8")) as {
  testResults: { name: string; message: string; assertionResults: Result[] }[];
};
// EP-003's stories (ST-019 to ST-025 since the flat IDs of EP-004, OQ-027).
const PENDING_BLOCK = /^(ST-0(19|2[0-5]) |DS-008 EP-003 commands)/;
const tests = report.testResults.flatMap((f) => f.assertionResults);
const pending = tests.filter((t) => t.status === "pending" || t.status === "skipped" || t.status === "todo");
const outside = pending.filter((t) => !PENDING_BLOCK.test(t.ancestorTitles[0] ?? ""));
const failed = tests.filter((t) => t.status === "failed");
const notLoaded = report.testResults.filter((f) => f.assertionResults.length === 0);

const byStory = new Map<string, string[]>();
for (const t of pending) {
  const story = t.ancestorTitles[0] ?? "(none)";
  byStory.set(story, [...(byStory.get(story) ?? []), t.title]);
}
console.log(
  `\n${tests.length} tests: ${tests.length - pending.length - failed.length} passing, ${pending.length} pending.`,
);
for (const [story, titles] of [...byStory].sort()) console.log(`  ${story}: ${titles.length} pending`);

let ok = true;
for (const t of outside) {
  console.error(`Not allowed to be pending (outside an EP-003 story): ${t.title}`);
  ok = false;
}
for (const t of failed) {
  console.error(`Failed: ${t.title}`);
  ok = false;
}
for (const f of notLoaded) {
  console.error(`Did not load: ${f.name}\n${f.message}`);
  ok = false;
}
if (process.argv.includes("--sprint-end") && pending.length > 0) {
  console.error(`Sprint end: ${pending.length} tests are still pending, so their code is missing.`);
  ok = false;
}
if (!ok) process.exit(1);
