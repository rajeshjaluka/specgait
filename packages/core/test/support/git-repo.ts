// Real git repositories for EP-003 tests (ADR-006): a bare "origin" and a clone that is also a SpecGait repository.
// Built with the git command directly, never with the code under test.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { openRepo, type Repo } from "@specgait/core";
import { DEFAULT_GROUPS, type GroupConfig, writeBaseRepo } from "./fixture-writer.ts";
import { tempDir } from "./helpers.ts";

export interface GitRepo {
  dir: string;
  origin: string;
  git(args: string[], as?: string): string;
  /** Writes files (path to content) and commits them on the current branch. */
  commit(files: Record<string, string>, message: string, as?: string): string;
  /** Creates and switches to a branch from the given start (default main). */
  branch(name: string, from?: string): void;
  push(branch: string): void;
  /** Squash-merges branch into main on origin and returns the new main commit. */
  squashMerge(branch: string): string;
  /** Merges branch into main with a merge commit on origin and returns it. */
  mergeCommit(branch: string): string;
  open(): Promise<Repo>;
}

const ENV = { ...process.env, LC_ALL: "C", GIT_CONFIG_NOSYSTEM: "1" };

export function lines(n: number, prefix = "line"): string {
  return `${Array.from({ length: n }, (_, i) => `${prefix} ${i + 1}`).join("\n")}\n`;
}

/** The EP-003 test team: ben is a developer, cy a business user; ann and others are only branch authors. */
export const TEAM: Record<string, GroupConfig> = {
  ...DEFAULT_GROUPS,
  "business-user": {
    members: ["rajeshjaluka (business-user)", "cy (business-user)"],
    quorum: 1,
    quorum_scope: "overall",
  },
  developer: { members: ["rajeshjaluka (developer)", "ben (developer)"], quorum: 1, quorum_scope: "overall" },
};

export function gitRepo(groups: Record<string, GroupConfig> = TEAM): GitRepo {
  const base = tempDir();
  const origin = join(base, "origin.git");
  const dir = join(base, "clone");
  const run = (cwd: string, args: string[], as = "Ann") =>
    execFileSync("git", args, {
      cwd,
      env: {
        ...ENV,
        GIT_AUTHOR_NAME: as,
        GIT_AUTHOR_EMAIL: `${as.toLowerCase()}@example.com`,
        GIT_COMMITTER_NAME: as,
        GIT_COMMITTER_EMAIL: `${as.toLowerCase()}@example.com`,
      },
      encoding: "utf8",
    }).trim();
  run(base, ["init", "-q", "--bare", "-b", "main", origin]);
  run(base, ["clone", "-q", origin, dir]);
  run(dir, ["checkout", "-q", "-b", "main"]);
  writeBaseRepo(dir, groups);
  run(dir, ["add", "-A"]);
  run(dir, ["commit", "-q", "-m", "SpecGait base"]);
  run(dir, ["push", "-q", "-u", "origin", "main"]);

  const repo: GitRepo = {
    dir,
    origin,
    git: (args, as) => run(dir, args, as),
    commit(files, message, as) {
      for (const [path, content] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        writeFileSync(join(dir, path), content);
      }
      run(dir, ["add", "-A"], as);
      run(dir, ["commit", "-q", "-m", message], as);
      return run(dir, ["rev-parse", "HEAD"]);
    },
    branch(name, from = "main") {
      run(dir, ["checkout", "-q", "-b", name, from]);
    },
    push(branch) {
      run(dir, ["push", "-q", "-u", "origin", branch]);
    },
    squashMerge(branch) {
      run(dir, ["checkout", "-q", "main"]);
      run(dir, ["pull", "-q", "origin", "main"]);
      run(dir, ["merge", "-q", "--squash", branch]);
      run(dir, ["commit", "-q", "-m", `Squash ${branch}`]);
      run(dir, ["push", "-q", "origin", "main"]);
      return run(dir, ["rev-parse", "HEAD"]);
    },
    mergeCommit(branch) {
      run(dir, ["checkout", "-q", "main"]);
      run(dir, ["pull", "-q", "origin", "main"]);
      run(dir, ["merge", "-q", "--no-ff", "-m", `Merge ${branch}`, branch]);
      run(dir, ["push", "-q", "origin", "main"]);
      return run(dir, ["rev-parse", "HEAD"]);
    },
    open: () => openRepo(dir),
  };
  return repo;
}
