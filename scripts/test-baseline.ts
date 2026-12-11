// Phase 5 baseline check (DS-006). Until the Phase 6 build, the suite must load and run, every test that needs the
// library must fail only because it is not built yet, and the tests that need no library must pass.
// Phase 6 replaces this step in CI with `pnpm test`, which must pass.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const out = join(tmpdir(), "specgait-vitest.json");
try {
  execFileSync("pnpm", ["exec", "vitest", "run", "--reporter=json", `--outputFile=${out}`], { stdio: "inherit" });
} catch {
  // Failures are expected in Phase 5; the report is checked below.
}
interface Assertion {
  title: string;
  status: string;
  failureMessages: string[];
}
const report = JSON.parse(readFileSync(out, "utf8")) as {
  numTotalTests: number;
  testResults: { name: string; status: string; message: string; assertionResults: Assertion[] }[];
};
const loadErrors = report.testResults.filter((f) => f.assertionResults.length === 0);
const tests = report.testResults.flatMap((f) => f.assertionResults);
const waiting = (message: string) => message.includes("not built yet") || message.includes("not_implemented");
const notBuilt = tests.filter((t) => t.status === "failed" && t.failureMessages.some(waiting));
const passed = tests.filter((t) => t.status === "passed");
// A test that did not run (skipped, or its setup failed) is not a pass and is not waiting: it is unexpected.
const otherFailures = tests.filter((t) => t.status !== "passed" && !notBuilt.includes(t));

console.log(
  `\n${tests.length} tests: ${notBuilt.length} waiting for the build, ${passed.length} passing, ${otherFailures.length} failing for another reason.`,
);
for (const f of loadErrors) console.error(`Did not load: ${f.name}\n${f.message}`);
for (const t of otherFailures) console.error(`Unexpected failure: ${t.title}\n${t.failureMessages[0]?.split("\n")[0]}`);
if (loadErrors.length > 0 || otherFailures.length > 0) process.exit(1);
