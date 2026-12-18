// Test reports (OQ-026): Vitest or Jest JSON, a small SpecGait JSON format, or JUnit XML (through sax, ADR-008).
// A test is matched to a SpecGait artifact by the ID its name starts with (OQ-026 Q2).
import sax from "sax";
import { SpecGaitError, type TestOutcome } from "./types.ts";

export const MAX_REPORT_BYTES = 50_000_000;

export interface TestCase {
  name: string;
  outcome: TestOutcome;
}

const ID_AT_START = /^([A-Z]+(?:-\d{3,})+)(?=$|[\s:.,)])/;

/** The SpecGait ID a test name starts with, if any. */
export function idOf(name: string): string | undefined {
  return ID_AT_START.exec(name.trim())?.[1];
}

const bad = (why: string) =>
  new SpecGaitError("invalid_field", `The test report ${why}`, [
    { path: "report", rule: "a JSON or JUnit XML test report" },
  ]);

function fromStatus(status: unknown): TestOutcome {
  if (status === "passed" || status === "pass") return "pass";
  if (status === "failed" || status === "fail") return "fail";
  return "skipped";
}

/** Reads a report's text. JSON: Vitest or Jest (testResults), or SpecGait's own { results: [{ name, outcome }] }. */
export function parseReport(text: string): TestCase[] {
  if (text.length > MAX_REPORT_BYTES) throw bad(`is larger than ${MAX_REPORT_BYTES} bytes`);
  const start = text.trimStart()[0];
  if (start === "<") return parseJunit(text);
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw bad("is neither JSON nor XML");
  }
  const obj = (data ?? {}) as Record<string, unknown>;
  if (Array.isArray(obj.testResults)) {
    const cases: TestCase[] = [];
    for (const file of obj.testResults as Record<string, unknown>[])
      for (const t of (file?.assertionResults as Record<string, unknown>[] | undefined) ?? [])
        cases.push({ name: String(t.title ?? t.fullName ?? ""), outcome: fromStatus(t.status) });
    return cases;
  }
  if (Array.isArray(obj.results))
    return (obj.results as Record<string, unknown>[]).map((r) => {
      const outcome = r?.outcome;
      if (outcome !== "pass" && outcome !== "fail" && outcome !== "skipped")
        throw bad(`has outcome ${String(outcome)}; use pass, fail or skipped`);
      return { name: String(r.name ?? r.id ?? ""), outcome };
    });
  throw bad("has neither testResults (Vitest or Jest) nor results (SpecGait)");
}

/** JUnit XML: each <testcase name="...">, failed by a <failure> or <error> child, skipped by <skipped>. */
function parseJunit(text: string): TestCase[] {
  const cases: TestCase[] = [];
  let current: TestCase | undefined;
  const parser = sax.parser(true);
  let failure: Error | undefined;
  parser.onerror = (e) => {
    failure = e;
  };
  parser.onopentag = (tag) => {
    if (tag.name === "testcase") current = { name: tag.attributes.name ?? "", outcome: "pass" };
    else if (current && (tag.name === "failure" || tag.name === "error")) current.outcome = "fail";
    else if (current && tag.name === "skipped" && current.outcome !== "fail") current.outcome = "skipped";
  };
  parser.onclosetag = (name) => {
    if (name === "testcase" && current) {
      cases.push(current);
      current = undefined;
    }
  };
  try {
    parser.write(text).close();
  } catch (e) {
    failure ??= e as Error;
  }
  if (failure) throw bad(`is not well-formed XML: ${failure.message.split("\n")[0]}`);
  return cases;
}

/** One result per ID: fail if any of its tests failed, pass if any passed, otherwise skipped. */
export function byId(cases: TestCase[]): {
  results: Map<string, { outcome: TestOutcome; tests: number }>;
  unmatched: string[];
} {
  const results = new Map<string, { outcome: TestOutcome; tests: number }>();
  const unmatched: string[] = [];
  for (const c of cases) {
    const id = idOf(c.name);
    if (!id) {
      unmatched.push(c.name);
      continue;
    }
    const was = results.get(id);
    const rank = { fail: 2, pass: 1, skipped: 0 } as const;
    const outcome = !was || rank[c.outcome] > rank[was.outcome] ? c.outcome : was.outcome;
    results.set(id, { outcome, tests: (was?.tests ?? 0) + 1 });
  }
  return { results, unmatched };
}
