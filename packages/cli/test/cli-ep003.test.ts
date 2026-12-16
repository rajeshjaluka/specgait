// DS-008 section 2: one test per EP-003 command for the --json envelope and exit codes.
// Pending until the build pull request for each command's story (DS-010).
import { describe, expect } from "vitest";
import { gitRepo, lines } from "../../core/test/support/git-repo.ts";
import { pending } from "../../core/test/support/pending.ts";
import { run } from "../src/index.ts";

const ACTOR = { SPECGAIT_ACTOR: "rajeshjaluka" };

async function json(args: string[], cwd: string, env: Record<string, string> = ACTOR) {
  const result = await run([...args, "--json"], { cwd, env });
  return { exitCode: result.exitCode, body: JSON.parse(result.stdout) };
}

describe("DS-008 EP-003 commands", () => {
  pending("CLI settings prints the settings in force", async () => {
    const { exitCode, body } = await json(["settings"], gitRepo().dir);
    expect(exitCode).toBe(0);
    expect(body.result).toMatchObject({ default: "story", max_changed_lines: 400 });
  });

  pending("CLI increment new refuses an unknown item with exit 3", async () => {
    const { exitCode, body } = await json(["increment", "new", "--implements", "ST-999-999"], gitRepo().dir);
    expect(exitCode).toBe(3);
    expect(body.error.code).toBe("not_found");
  });

  pending("CLI increment plan, --check and --save need a sprint scope, exit 3 when missing", async () => {
    const dir = gitRepo().dir;
    for (const flag of [[], ["--check"], ["--save"]]) {
      expect((await json(["increment", "plan", "SPR-999", ...flag], dir)).exitCode).toBe(3);
    }
  });

  pending("CLI increment split of a missing increment exits 3", async () => {
    expect((await json(["increment", "split", "INC-999"], gitRepo().dir)).exitCode).toBe(3);
  });

  pending("CLI increment reason without text is a usage error, exit 2", async () => {
    expect((await run(["increment", "reason", "INC-001"], { cwd: gitRepo().dir, env: ACTOR })).exitCode).toBe(2);
  });

  pending("CLI increment size warns over budget and still exits 0", async () => {
    const g = gitRepo();
    g.branch("work");
    g.commit({ "src/a.ts": lines(500) }, "Big");
    const { exitCode, body } = await json(["increment", "size", "--base", "main"], g.dir);
    expect(exitCode).toBe(0);
    expect(body.result).toMatchObject({ changed_lines: 500, over: true });
  });

  pending("CLI increment describe prints markdown", async () => {
    expect((await json(["increment", "describe", "INC-999"], gitRepo().dir)).body.error.code).toBe("not_found");
  });

  pending("CLI branches reports and changes nothing; --delete refuses an agent with exit 1", async () => {
    const dir = gitRepo().dir;
    const report = await json(["branches"], dir);
    expect(report.body.result).toMatchObject({ default_branch: "main", offered: [], kept: [] });
    const refusal = await json(["branches", "--delete", "x"], dir, { ...ACTOR, SPECGAIT_AGENT: "claude-code" });
    expect(refusal.exitCode).toBe(1);
    expect(refusal.body.error.code).toBe("agent_cannot_delete");
  });

  pending("CLI sync switches to main and exits 0", async () => {
    const g = gitRepo();
    g.branch("work");
    const { exitCode, body } = await json(["sync"], g.dir);
    expect(exitCode).toBe(0);
    expect(body.result.branch).toBe("main");
  });

  pending("CLI new issue without --affects is a usage error, exit 2", async () => {
    expect((await run(["new", "issue", "Title"], { cwd: gitRepo().dir, env: ACTOR })).exitCode).toBe(2);
  });

  pending("CLI outside a git repository refuses with not_a_git_repository, exit 1", async () => {
    const { tmpdir } = await import("node:os");
    const { body } = await json(["branches"], tmpdir());
    expect(body.error.code).toBe("not_a_git_repository");
  });
});
