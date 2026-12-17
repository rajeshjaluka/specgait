// The specgait command (DS-002 sections 4 and 5). Runs in-process so tests and the bin share one path.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  type Actor,
  type LinkType,
  mergeHistory,
  openRepo,
  type Repo,
  requireGitRepository,
  SpecGaitError,
  type TestOutcome,
} from "@specgait/core";
import { Command, CommanderError } from "commander";

export interface RunResult {
  stdout: string;
  exitCode: number;
}

type Env = Record<string, string | undefined>;

/** Exit codes (DS-002 section 5): 0 success, 1 refused by a rule, 2 usage error, 3 not found, 4 integrity failure. */
function exitCodeFor(code: string): number {
  if (code === "not_found") return 3;
  if (code === "hash_mismatch" || code === "history_chain_broken") return 4;
  return 1;
}

class UsageError extends Error {}

interface NewOptions {
  parent: string[];
  owner?: string;
  affects: string[];
  description?: string;
}

/** JSON output uses snake_case keys (DS-005); the library uses camelCase. */
function snake(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(snake);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([k, v]) => [
      k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`),
      snake(v),
    ]),
  );
}

/** Who is acting: SPECGAIT_ACTOR, or SPECGAIT_AGENT for an agent (recorded as kind agent, BA-001-007-004). */
function actorFrom(env: Env): Actor {
  const agent = env.SPECGAIT_AGENT?.trim();
  const step = env.SPECGAIT_STEP?.trim();
  if (agent) return { name: agent, kind: "agent", agent, ...(step ? { step } : {}) };
  const name = env.SPECGAIT_ACTOR?.trim();
  if (!name) throw new UsageError("Set SPECGAIT_ACTOR to your user name (or SPECGAIT_AGENT for an agent)");
  return { name, kind: "user" };
}

/** "ID@3" -> { id, version }. */
function idAt(text: string): { id: string; version?: number } {
  const [id, version] = text.split("@");
  if (version !== undefined && !/^[1-9][0-9]*$/.test(version)) throw new UsageError(`Bad version in ${text}`);
  return { id: id ?? "", ...(version ? { version: Number(version) } : {}) };
}

/** Runs one command in-process. argv excludes "node" and the script name. */
export async function run(argv: string[], options: { cwd: string; env?: Env }): Promise<RunResult> {
  const env: Env = options.env ?? process.env;
  const json = argv.includes("--json");
  let output: unknown;
  let exitCode = 0;
  let usage = "";
  /** Text printed as it is without --json (the PR description). */
  let plainText: string | undefined;

  const program = new Command("specgait")
    .exitOverride()
    .configureOutput({ writeOut: (s) => (usage += s), writeErr: (s) => (usage += s) })
    .option("--json", "print a JSON envelope")
    .option("--repo <path>", "repository folder", ".");
  const repo = async (): Promise<Repo> => openRepo(resolve(options.cwd, program.opts().repo as string));
  /** For git commands: refuses outside a git repository before reading SpecGait files (DS-008). */
  const gitRepo = async (): Promise<Repo> => {
    await requireGitRepository(resolve(options.cwd, program.opts().repo as string));
    return repo();
  };
  const role = (o: { role?: string }) => {
    if (!o.role) throw new UsageError("--role is required");
    return o.role;
  };
  const collect = (value: string, previous: string[]) => [...previous, value];

  program
    .command("new <type> <title>")
    .option("--parent <id>", "derives_from parent (repeatable)", collect, [])
    .option("--owner <user>")
    .option("--affects <id>", "for an issue: an artifact it affects (repeatable, ADR-007)", collect, [])
    .option("--description <text>", "for an issue: what is wrong")
    .action(async (type: string, title: string, o: NewOptions) => {
      const actor = actorFrom(env);
      if (type === "issue") {
        if (o.affects.length === 0) throw new UsageError("new issue needs --affects <ID> (repeatable)");
        const issues = await (await repo()).newIssue({
          title,
          description: o.description ?? "",
          affects: o.affects,
          owner: o.owner ?? actor.name,
          actor,
        });
        output = { issues };
        return;
      }
      output = await (await repo()).create({
        type,
        title,
        owner: o.owner ?? actor.name,
        parents: o.parent.map((id) => ({ type: "derives_from" as const, id })),
        actor,
      });
    });
  program.command("edit <id>").action(async (id: string) => {
    output = await (await repo()).edit(id, actorFrom(env));
  });
  program.command("save <id>").action(async (id: string) => {
    output = await (await repo()).save(id, actorFrom(env));
  });
  program.command("diff <a> <b>").action(async (a: string, b: string) => {
    const from = idAt(a);
    const to = idAt(b);
    if (from.id !== to.id || from.version === undefined || to.version === undefined) {
      throw new UsageError("diff needs two versions of one artifact, such as EP-001@1 EP-001@2");
    }
    output = { diff: await (await repo()).diff(from.id, from.version, to.version) };
  });
  program.command("show <id>").action(async (text: string) => {
    const { id, version } = idAt(text);
    output = await (await repo()).show(id, version);
  });
  for (const name of ["link", "unlink"] as const) {
    program.command(`${name} <from> <type> <to>`).action(async (from: string, type: string, to: string) => {
      await (await repo())[name](from, type as LinkType, to, actorFrom(env));
      output = { from, link: type, to };
    });
  }
  program.command("submit <id>").action(async (id: string) => {
    output = await (await repo()).submit(id, actorFrom(env));
  });
  program
    .command("approve <id>")
    .option("--role <role>")
    .option("--evidence <ref>", "evidence (repeatable)", collect, [])
    .action(async (id: string, o: { role?: string; evidence: string[] }) => {
      output = await (await repo()).decide(id, {
        outcome: "approve",
        role: role(o),
        ...(o.evidence.length ? { evidence: o.evidence } : {}),
        actor: actorFrom(env),
      });
    });
  program
    .command("return <id>")
    .option("--role <role>")
    .option("--feedback <text>")
    .option("--attachment <path>")
    .action(async (id: string, o: { role?: string; feedback?: string; attachment?: string }) => {
      output = await (await repo()).decide(id, {
        outcome: "return",
        role: role(o),
        ...(o.feedback ? { feedback: o.feedback } : {}),
        ...(o.attachment ? { attachment: o.attachment } : {}),
        actor: actorFrom(env),
      });
    });
  program
    .command("park <id>")
    .option("--role <role>")
    .option("--reason <text>")
    .action(async (id: string, o: { role?: string; reason?: string }) => {
      output = await (await repo()).decide(id, {
        outcome: "park",
        role: role(o),
        ...(o.reason ? { reason: o.reason } : {}),
        actor: actorFrom(env),
      });
    });
  program.command("reactivate <id>").action(async (id: string) => {
    output = await (await repo()).reactivate(id, actorFrom(env));
  });
  program
    .command("confirm <id>")
    .option("--role <role>")
    .action(async (id: string, o: { role?: string }) => {
      output = await (await repo()).confirm(id, role(o), actorFrom(env));
    });
  program.command("impact <id>").action(async (id: string) => {
    output = { wouldMarkStale: await (await repo()).impact(id) };
  });
  program
    .command("trace <id>")
    .option("--up")
    .option("--down")
    .action(async (id: string, o: { up?: boolean; down?: boolean }) => {
      if (Boolean(o.up) === Boolean(o.down)) throw new UsageError("trace needs exactly one of --up or --down");
      output = await (await repo()).trace(id, o.up ? "up" : "down");
    });
  program.command("coverage <epics...>").action(async (epics: string[]) => {
    output = await (await repo()).coverage(epics);
  });
  program.command("readiness <epics...>").action(async (epics: string[]) => {
    output = await (await repo()).readiness(epics);
  });
  program.command("history <id>").action(async (id: string) => {
    output = { entries: await (await repo()).history(id) };
  });
  program.command("check").action(async () => {
    const result = await (await repo()).check();
    output = result;
    if (result.problems.length > 0) exitCode = 4;
  });
  const increment = program.command("increment").description("Increments: what one pull request implements");
  increment
    .command("new")
    .description("Create an INC draft implementing exactly the named approved items")
    .option("--implements <ids...>", "stories, assertions, designs, ADRs, issues, or an epic for its open stories")
    .option("--branch <branch>", "the branch it is built on (default: the current branch)")
    .action(async (o: { implements?: string[]; branch?: string }) => {
      output = await (await gitRepo()).createIncrement({
        implements: o.implements ?? [],
        ...(o.branch ? { branch: o.branch } : {}),
        actor: actorFrom(env),
      });
    });
  increment
    .command("plan <sprint>")
    .description("Propose plan.yaml for a sprint scope; --check an edited plan; --save it as INC drafts")
    .option("--check")
    .option("--save")
    .action(async (sprint: string, o: { check?: boolean; save?: boolean }) => {
      if (o.check && o.save) throw new UsageError("Use --check or --save, not both");
      const mode = o.save ? "save" : o.check ? "check" : "propose";
      const result = await (await repo()).planIncrements(sprint, mode, actorFrom(env));
      output = result;
      if (mode === "check" && result.problems.length > 0) exitCode = 1;
    });
  increment
    .command("size [id]")
    .description("Count the increment's changed lines against the team budget; over budget is only a warning")
    .option("--base <ref>", "count from here (default: the previous part, or the default branch)")
    .action(async (id: string | undefined, o: { base?: string }) => {
      output = await (await gitRepo()).incrementSize(id, o.base);
    });
  increment
    .command("reason <id> [text]")
    .description("Record why the increment may exceed the review-size budget")
    .action(async (id: string, text: string | undefined) => {
      if (!text?.trim())
        throw new UsageError('increment reason needs the reason text: increment reason <INC-ID> "<text>"');
      await (await repo()).setIncrementReason(id, text, actorFrom(env));
      output = { increment: id, reason: text.trim() };
    });
  increment
    .command("describe [id]")
    .description("Print the pull request description for the increment")
    .action(async (id: string | undefined) => {
      const result = await (await repo()).describeIncrement(id);
      output = result;
      plainText = result.markdown;
    });
  increment
    .command("split <id>")
    .description("Create the next part of a stack: a new increment for the rest that follows this one")
    .action(async (id: string) => {
      output = await (await gitRepo()).splitIncrement(id, actorFrom(env));
    });
  const test = program.command("test").description("Test results for pull request descriptions (OQ-026)");
  test
    .command("import <file>")
    .description("Record the results in a Vitest, Jest, SpecGait JSON or JUnit XML report")
    .option("--commit <sha>", "the commit that was tested (default: the one checked out)")
    .action(async (file: string, o: { commit?: string }) => {
      output = await (await repo()).importTestResults(resolve(options.cwd, file), actorFrom(env), {
        ...(o.commit ? { commit: o.commit } : {}),
      });
    });
  test
    .command("record <id> <outcome>")
    .description("Record one result by hand: pass, fail or skipped")
    .option("--commit <sha>", "the commit that was tested (default: the one checked out)")
    .action(async (id: string, outcome: string, o: { commit?: string }) => {
      if (!["pass", "fail", "skipped"].includes(outcome)) throw new UsageError("outcome must be pass, fail or skipped");
      output = await (await gitRepo()).recordTestResult(id, outcome as TestOutcome, actorFrom(env), o.commit);
    });
  test
    .command("run")
    .description("Run the team's approved test command (or, with --agent, its agent command) and record the report")
    .option("--agent", "have the configured agent run the tests; results are marked as LLM-reported")
    .action(async (o: { agent?: boolean }) => {
      output = await (await gitRepo()).runTests(actorFrom(env), { agent: Boolean(o.agent) });
    });
  program
    .command("settings")
    .description("Show the team settings in force: the latest approved WF-001 version")
    .action(async () => {
      output = await (await repo()).settings();
    });
  program
    .command("branches")
    .description("Report remote branches whose work is on the default branch; --delete removes named ones")
    .option("--delete <branches...>")
    .action(async (o: { delete?: string[] }) => {
      const r = await gitRepo();
      output = o.delete ? await r.deleteBranches(o.delete, actorFrom(env)) : await r.branches();
    });
  program
    .command("sync")
    .description("Switch to the default branch, pull, and prune deleted remote branches")
    .action(async () => {
      output = await (await gitRepo()).sync();
    });
  program.command("init").action(async () => {
    const cwd = resolve(options.cwd, program.opts().repo as string);
    const driver = "specgait merge-history %O %A %B";
    execFileSync("git", ["config", "--local", "merge.specgait-history.name", "SpecGait history merge"], { cwd });
    execFileSync("git", ["config", "--local", "merge.specgait-history.driver", driver], { cwd });
    output = { merge_driver: driver };
  });
  program.command("merge-history <base> <ours> <theirs>").action(async (base: string, ours: string, theirs: string) => {
    const at = (p: string) => resolve(options.cwd, p);
    const merged = mergeHistory(
      readFileSync(at(base), "utf8"),
      readFileSync(at(ours), "utf8"),
      readFileSync(at(theirs), "utf8"),
    );
    writeFileSync(at(ours), merged);
    output = { merged: true };
  });

  let error: { code: string; message: string; fields: unknown[] } | undefined;
  try {
    await program.parseAsync(argv, { from: "user" });
  } catch (e) {
    if (e instanceof CommanderError) {
      if (e.exitCode === 0) return { stdout: usage.trimEnd(), exitCode: 0 };
      error = { code: "invalid_field", message: e.message, fields: [] };
      exitCode = 2;
    } else if (e instanceof UsageError) {
      error = { code: "invalid_field", message: e.message, fields: [] };
      exitCode = 2;
    } else if (e instanceof SpecGaitError) {
      error = { code: e.code, message: e.message, fields: e.fields };
      exitCode = exitCodeFor(e.code);
    } else {
      error = { code: "invalid_field", message: (e as Error).message ?? String(e), fields: [] };
      exitCode = 1;
    }
  }
  const envelope = error ? { ok: false, error } : { ok: true, result: snake(output) };
  if (json) return { stdout: JSON.stringify(envelope), exitCode };
  if (error) return { stdout: `${usage}error ${error.code}: ${error.message}`.trimEnd(), exitCode };
  if (plainText !== undefined) return { stdout: plainText, exitCode };
  return { stdout: JSON.stringify(envelope.result ?? {}, null, 2), exitCode };
}
