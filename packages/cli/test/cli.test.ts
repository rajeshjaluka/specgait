// DS-002 section 4 and 5: one test per command for the --json envelope and exit codes (test design choice 3A).
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { run as runCli } from "../src/index.ts";

/** Runs the command; a stub answer ("not_implemented") fails the test with that reason, until Phase 6. */
async function run(argv: string[], options: { cwd: string; env?: Record<string, string> }) {
  const result = await runCli(argv, options);
  if (result.stdout.includes('"code":"not_implemented"')) throw new Error(`not_implemented: ${result.stdout}`);
  return result;
}

const ROOT = join(import.meta.dirname, "../../..");

function fixture(name = "graph-basic"): string {
  const dir = mkdtempSync(join(tmpdir(), "specgait-cli-"));
  cpSync(join(ROOT, "fixtures", name), dir, { recursive: true });
  return dir;
}

async function json(args: string[], cwd: string, env: Record<string, string> = { SPECGAIT_ACTOR: "rajeshjaluka" }) {
  const result = await run([...args, "--json"], { cwd, env });
  return { exitCode: result.exitCode, body: JSON.parse(result.stdout) };
}

describe("DS-002 command-line tool", () => {
  it("CLI new prints the new artifact and exits 0", async () => {
    const { exitCode, body } = await json(["new", "epic", "Another epic"], fixture());
    expect(exitCode).toBe(0);
    expect(body).toEqual({ ok: true, result: expect.objectContaining({ id: "EP-002", version: 1, status: "draft" }) });
  });

  it("CLI new refuses an unknown type with exit 1 and names the field", async () => {
    const { exitCode, body } = await json(["new", "spaceship", "X"], fixture());
    expect(exitCode).toBe(1);
    expect(body.error).toMatchObject({ code: "unknown_type", fields: [expect.objectContaining({ path: "type" })] });
  });

  it("CLI new without a title is a usage error, exit 2", async () => {
    expect((await run(["new", "epic"], { cwd: fixture() })).exitCode).toBe(2);
  });

  it("CLI edit and save make version 2 as draft", async () => {
    const dir = fixture();
    expect((await json(["edit", "EP-001"], dir)).exitCode).toBe(0);
    const { body } = await json(["save", "EP-001"], dir);
    expect(body.result).toMatchObject({ id: "EP-001", version: 2, status: "draft" });
  });

  it("CLI diff shows changes between two versions", async () => {
    const dir = fixture();
    await json(["edit", "EP-001"], dir);
    await json(["save", "EP-001"], dir);
    expect((await json(["diff", "EP-001@1", "EP-001@2"], dir)).exitCode).toBe(0);
  });

  it("CLI show of a missing artifact exits 3 with not_found", async () => {
    const { exitCode, body } = await json(["show", "EP-999"], fixture());
    expect(exitCode).toBe(3);
    expect(body.error.code).toBe("not_found");
  });

  it("CLI link and unlink succeed and a cycle exits 1", async () => {
    const dir = fixture();
    expect((await json(["unlink", "EV-001", "verifies", "BA-001-001-001"], dir)).exitCode).toBe(0);
    expect((await json(["link", "EV-001", "verifies", "BA-001-001-001"], dir)).exitCode).toBe(0);
    expect((await json(["link", "ST-001-001", "derives_from", "BA-001-001-001"], dir)).body.error.code).toBe("cycle");
  });

  it("CLI submit, approve, return, park and reactivate report status", async () => {
    const dir = fixture("returns-3-members-quorum-2");
    const returned = await json(["return", "BA-001-001-001", "--role", "business-user", "--feedback", "Fix"], dir, {
      SPECGAIT_ACTOR: "ann",
    });
    expect(returned.body.result.artifact.status).toBe("proposed");
    const approved = await json(["approve", "BA-001-001-001", "--role", "business-user"], dir, {
      SPECGAIT_ACTOR: "ben",
    });
    expect(approved.body.result).toMatchObject({ outcome: "approve", counted: true, quorum_met: false });
    const parked = await json(["park", "BA-001-001-001", "--role", "business-user", "--reason", "Later"], dir, {
      SPECGAIT_ACTOR: "cy",
    });
    expect(parked.exitCode).toBe(0);
    const dir2 = fixture("single-member");
    await json(["park", "BA-001-001-001", "--role", "business-user", "--reason", "Later"], dir2);
    expect((await json(["reactivate", "BA-001-001-001"], dir2)).body.result.status).toBe("draft");
    const dir3 = fixture();
    await json(["edit", "EP-001"], dir3);
    await json(["save", "EP-001"], dir3);
    expect((await json(["submit", "EP-001"], dir3)).body.result.status).toBe("proposed");
  });

  it("CLI approve as an agent exits 1 with agent_cannot_decide", async () => {
    const { exitCode, body } = await json(
      ["approve", "BA-001-001-001", "--role", "business-user"],
      fixture("single-member"),
      {
        SPECGAIT_ACTOR: "rajeshjaluka",
        SPECGAIT_AGENT: "claude-code",
      },
    );
    expect(exitCode).toBe(1);
    expect(body.error.code).toBe("agent_cannot_decide");
  });

  it("CLI confirm returns a stale artifact to approved", async () => {
    const dir = fixture();
    await json(["edit", "BA-001-001-001"], dir);
    await json(["save", "BA-001-001-001"], dir);
    await json(["submit", "BA-001-001-001"], dir);
    await json(["approve", "BA-001-001-001", "--role", "business-user"], dir);
    expect((await json(["confirm", "ADR-001", "--role", "developer"], dir)).body.result.artifact.status).toBe(
      "approved",
    );
  });

  it("CLI impact, trace, coverage and readiness print their result shapes", async () => {
    const dir = fixture();
    expect((await json(["impact", "ST-001-001"], dir)).body.result.would_mark_stale).toHaveLength(4);
    expect((await json(["trace", "EV-001", "--up"], dir)).body.result.direction).toBe("up");
    expect((await json(["trace", "EP-001", "--down"], dir)).body.result.direction).toBe("down");
    expect((await json(["coverage", "EP-001"], dir)).body.result.epics).toHaveLength(1);
    expect((await json(["readiness", "EP-001"], dir)).body.result.ready).toBe(true);
  });

  it("CLI history lists entries; check exits 4 on an integrity failure", async () => {
    const dir = fixture();
    expect((await json(["history", "EP-001"], dir)).body.result.entries.length).toBeGreaterThan(0);
    expect((await json(["check"], dir)).exitCode).toBe(0);
    const { writeFileSync, readFileSync } = await import("node:fs");
    const file = join(dir, "epics/ep-001/v1.md");
    writeFileSync(file, `${readFileSync(file, "utf8")}x`);
    expect((await json(["check"], dir)).exitCode).toBe(4);
  });

  it("CLI init registers the history merge driver in the local git config only", async () => {
    const { execFileSync } = await import("node:child_process");
    const dir = fixture();
    execFileSync("git", ["init", "-q"], { cwd: dir });
    expect((await json(["init"], dir)).exitCode).toBe(0);
    const driver = execFileSync("git", ["config", "--local", "merge.specgait-history.driver"], {
      cwd: dir,
      encoding: "utf8",
    });
    expect(driver.trim()).toBe("specgait merge-history %O %A %B");
  });

  it("CLI merge-history merges two appended histories and exits 0", async () => {
    const { readFileSync, writeFileSync } = await import("node:fs");
    const { sha256 } = await import("../../core/test/support/fixture-writer.ts");
    const dir = fixture();
    const base = readFileSync(join(dir, "epics/ep-001/history.jsonl"), "utf8");
    const last = base.trimEnd().split("\n").at(-1) ?? "";
    const entry = (seq: number, actor: string, target: string) =>
      JSON.stringify({
        seq,
        at: "2026-12-02T09:00:00Z",
        actor,
        kind: "user",
        action: "linked",
        link: "governed_by",
        target,
        prev: sha256(last),
      });
    const files = { base: join(dir, "base"), ours: join(dir, "ours"), theirs: join(dir, "theirs") };
    writeFileSync(files.base, base);
    writeFileSync(files.ours, `${base}${entry(7, "ann", "FND-003")}\n`);
    writeFileSync(files.theirs, `${base}${entry(7, "ben", "FND-001")}\n`);
    const result = await run(["merge-history", files.base, files.ours, files.theirs], { cwd: dir });
    expect(result.exitCode).toBe(0);
    expect(readFileSync(files.ours, "utf8")).toContain('"action":"merged"');
  });
});
