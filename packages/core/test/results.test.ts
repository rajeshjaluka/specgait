// ST-003-006 Describe a PR from its increment: test results from the four sources the owner asked for (OQ-026).
// 1 a report file uploaded, 2 a test command SpecGait runs, 3 a result recorded by hand, 4 an LLM agent's report.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { idOf, parseReport } from "../src/results.ts";
import { setSettings, sprintFor, storyWith } from "./support/ep003.ts";
import { gitRepo, lines } from "./support/git-repo.ts";
import { RJ } from "./support/helpers.ts";

async function setup() {
  const g = gitRepo();
  const repo = await g.open();
  const { epic } = await sprintFor(repo);
  const s = await storyWith(repo, epic, "S1");
  g.branch("work");
  const inc = await repo.createIncrement({ implements: [s.story], actor: RJ });
  g.commit({ "src/a.ts": lines(20) }, "Work");
  const [a1 = "", a2 = ""] = s.assertions;
  return { g, repo, story: s.story, a1, a2, inc: inc.increment.id };
}

/** A node command that writes the given report text to file, run without a shell. */
const writes = (file: string, text: string) => [
  "node",
  "-e",
  `require("fs").writeFileSync(${JSON.stringify(file)}, ${JSON.stringify(text)})`,
];

describe("ST-003-006 Test results reach SpecGait (OQ-026)", () => {
  it("OQ-026 Q2 a test is matched by the ID its name starts with", () => {
    expect(idOf("BA-003-006-001 lists the items")).toBe("BA-003-006-001");
    expect(idOf("EV-044: passes")).toBe("EV-044");
    expect(idOf("lists BA-003-006-001")).toBeUndefined();
    expect(idOf("NFR-014x")).toBeUndefined();
  });

  it("OQ-026 way 1 a Vitest JSON report is recorded per ID; fail wins and names without an ID are listed", async () => {
    const { g, repo, a1, a2 } = await setup();
    const report = {
      testResults: [
        {
          assertionResults: [
            { title: `${a1} first`, status: "passed" },
            { title: `${a1} second`, status: "failed" },
            { title: `${a2} only`, status: "passed" },
            { title: "helper without an id", status: "passed" },
            { title: "XX-999 unknown id", status: "passed" },
          ],
        },
      ],
    };
    writeFileSync(join(g.dir, "vitest.json"), JSON.stringify(report));
    const result = await repo.importTestResults("vitest.json", RJ);
    expect(result.source).toBe("file");
    expect(result.commit).toBe(g.git(["rev-parse", "HEAD"]));
    expect(result.recorded).toEqual([
      { id: a1, outcome: "fail", tests: 2 },
      { id: a2, outcome: "pass", tests: 1 },
    ]);
    expect(result.unmatched).toEqual(["helper without an id", "XX-999"]);
  });

  it("OQ-026 way 1 a JUnit XML report reads failures, errors and skips", async () => {
    const { g, repo, a1, a2, story } = await setup();
    const xml = `<?xml version="1.0"?><testsuites><testsuite name="s">
      <testcase name="${a1} ok"/>
      <testcase name="${a2} broken"><failure message="x">trace</failure></testcase>
      <testcase name="${story} later"><skipped/></testcase>
    </testsuite></testsuites>`;
    writeFileSync(join(g.dir, "junit.xml"), xml);
    const result = await repo.importTestResults("junit.xml", RJ);
    expect(result.recorded.map((r) => [r.id, r.outcome])).toEqual(
      [
        [a1, "pass"],
        [a2, "fail"],
        [story, "skipped"],
      ].sort(([a], [b]) => (a ?? "").localeCompare(b ?? "")),
    );
  });

  it("OQ-026 way 1 a malformed report or a bad outcome is refused with invalid_field", () => {
    expect(() => parseReport("<testsuite><testcase name='x'></testsuite>")).toThrow(/not well-formed/);
    expect(() => parseReport(JSON.stringify({ results: [{ name: "EV-001", outcome: "ok" }] }))).toThrow(/outcome ok/);
    expect(() => parseReport("neither")).toThrow(/neither JSON nor XML/);
  });

  it("OQ-026 way 1 JUnit XML entities are not expanded (no external entities)", () => {
    const xxe = `<?xml version="1.0"?><!DOCTYPE t [<!ENTITY x SYSTEM "file:///etc/passwd">]><testsuite><testcase name="&x;"/></testsuite>`;
    expect(() => parseReport(xxe)).toThrow(/not well-formed/);
  });

  it("OQ-026 way 3 a person records a result by hand and the description shows it", async () => {
    const { repo, a1, inc } = await setup();
    await repo.recordTestResult(a1, "pass", RJ);
    const { markdown } = await repo.describeIncrement(inc);
    expect(markdown).toContain(`${a1} S1 assertion 1: pass (recorded by ${RJ.name})`);
    await expect(repo.recordTestResult("EV-999", "pass", RJ)).rejects.toMatchObject({ code: "not_found" });
  });

  it("OQ-026 way 2 SpecGait runs the configured test command without a shell and records it as run by the tool", async () => {
    const { repo, a1, inc } = await setup();
    const report = JSON.stringify({ results: [{ name: `${a1} runs`, outcome: "pass" }] });
    await setSettings(repo, {}, { run: { command: writes("out.json", report), report: "out.json" } });
    const result = await repo.runTests(RJ);
    expect(result).toMatchObject({ source: "tool", recorded: [{ id: a1, outcome: "pass" }] });
    expect((await repo.describeIncrement(inc)).markdown).toContain(`${a1} S1 assertion 1: pass (run by node)`);
  });

  it("OQ-026 way 4 an LLM agent's report is recorded with source llm and named as an LLM", async () => {
    const { repo, a2, inc } = await setup();
    const report = JSON.stringify({ results: [{ name: `${a2} by agent`, outcome: "fail" }] });
    await setSettings(
      repo,
      {},
      { agent: { command: writes("agent.json", report), report: "agent.json", name: "claude-code" } },
    );
    const result = await repo.runTests(RJ, { agent: true });
    expect(result).toMatchObject({ source: "llm", recorded: [{ id: a2, outcome: "fail" }] });
    expect((await repo.describeIncrement(inc)).markdown).toContain("fail (reported by claude-code, an LLM)");
  });

  it("OQ-026 ways 2 and 4 refuse with invalid_setting when no command is configured, or the report is not written", async () => {
    const { repo } = await setup();
    await expect(repo.runTests(RJ)).rejects.toMatchObject({ code: "invalid_setting" });
    await expect(repo.runTests(RJ, { agent: true })).rejects.toMatchObject({ code: "invalid_setting" });
    await setSettings(repo, {}, { run: { command: ["node", "-e", "0"], report: "none.json" } });
    await expect(repo.runTests(RJ)).rejects.toMatchObject({ code: "not_found" });
  });

  it("OQ-026 a result from an older commit is shown with that commit", async () => {
    const { g, repo, a1, inc } = await setup();
    const old = g.git(["rev-parse", "HEAD"]);
    await repo.recordTestResult(a1, "pass", RJ);
    g.commit({ "src/b.ts": lines(5) }, "More");
    expect((await repo.describeIncrement(inc)).markdown).toContain(`at older commit ${old.slice(0, 7)}`);
  });
});
