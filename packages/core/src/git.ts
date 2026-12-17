// The git reader (ADR-006): the only code in the library that runs git. It runs the git command with execFile,
// never a shell; arguments are an array, branch names come after "--" where git allows it and are checked with
// git check-ref-format. No credential or remote URL is read or returned (NFR-013, T-16).
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { SpecGaitError } from "./types.ts";

const run = promisify(execFile);

/** Oldest git that has everything used here (ADR-006). */
export const MIN_GIT = [2, 34] as const;
const REMOTE = "origin";

export type MergedHow = "merged" | "squashed" | "rebased";

export type MergeCheck =
  | { merged: true; how: MergedHow; commit: string; authors: string[] }
  | { merged: false; unmatched: number };

/** What EP-003 needs from git (ADR-006). Later stories add changedLines and checkAttr. */
export interface GitReader {
  defaultBranch(): Promise<string>;
  /** The full ID of a commit. */
  commitOf(ref: string): Promise<string>;
  /** The branch checked out, or undefined on a detached head. */
  currentBranch(): Promise<string | undefined>;
  /** Branch names on the remote, as last fetched, without the default branch. */
  remoteBranches(): Promise<string[]>;
  /** Whether every change on branch is on base: as an ancestor, as one squashed commit, or commit by commit. */
  mergedInto(branch: string, base: string): Promise<MergeCheck>;
  deleteRemoteBranch(branch: string): Promise<void>;
  /** The commit where head left base. */
  mergeBase(base: string, head: string): Promise<string>;
  /** True when ref names a commit. */
  hasRef(ref: string): Promise<boolean>;
  /** Added and removed lines per file from base to head (binary files count as zero). */
  changedLines(base: string, head: string): Promise<{ path: string; added: number; removed: number }[]>;
  /** The paths that have the git attribute set, such as linguist-generated. */
  checkAttr(paths: string[], attribute: string): Promise<Set<string>>;
  /** Switches to the default branch, pulls it and prunes remote branches deleted on the server. */
  syncDefault(): Promise<{ branch: string; pulled: boolean; pruned: string[] }>;
}

/** Splits "git version 2.43.0" into numbers; true when at least MIN_GIT. */
export function gitVersionOk(text: string): boolean {
  const match = /git version (\d+)\.(\d+)/.exec(text);
  if (!match) return false;
  const [major, minor] = [Number(match[1]), Number(match[2])];
  return major > MIN_GIT[0] || (major === MIN_GIT[0] && minor >= MIN_GIT[1]);
}

let versionChecked: Promise<void> | undefined;

export class GitCli implements GitReader {
  readonly dir: string;

  private constructor(dir: string) {
    this.dir = dir;
  }

  /** Checks git's version once per process and that dir is inside a git work tree. */
  static async open(dir: string): Promise<GitCli> {
    versionChecked ??= run("git", ["--version"], { env: gitEnv() }).then(({ stdout }) => {
      if (!gitVersionOk(stdout))
        throw new SpecGaitError(
          "git_too_old",
          `SpecGait needs git ${MIN_GIT.join(".")} or later; found ${stdout.trim()}`,
        );
    });
    try {
      await versionChecked;
    } catch (e) {
      versionChecked = undefined;
      throw e;
    }
    const git = new GitCli(dir);
    const inside = await git.try(["rev-parse", "--is-inside-work-tree"]);
    if (inside !== "true") throw new SpecGaitError("not_a_git_repository", `${dir} is not inside a git repository`);
    return git;
  }

  private async git(args: string[], input?: string): Promise<string> {
    if (input === undefined) {
      const { stdout } = await run("git", args, { cwd: this.dir, env: gitEnv(), maxBuffer: 64 * 1024 * 1024 });
      return stdout.trim();
    }
    return new Promise((resolve, reject) => {
      const child = execFile("git", args, { cwd: this.dir, env: gitEnv(), maxBuffer: 64 * 1024 * 1024 }, (e, out) =>
        e ? reject(e) : resolve(out.trim()),
      );
      child.stdin?.end(input);
    });
  }

  /** Runs git and returns undefined instead of throwing when it exits non-zero. */
  private async try(args: string[]): Promise<string | undefined> {
    try {
      return await this.git(args);
    } catch {
      return undefined;
    }
  }

  async defaultBranch(): Promise<string> {
    const head = await this.try(["symbolic-ref", "--quiet", "--short", `refs/remotes/${REMOTE}/HEAD`]);
    if (head?.startsWith(`${REMOTE}/`)) return head.slice(REMOTE.length + 1);
    for (const name of ["main", "master"])
      if ((await this.try(["rev-parse", "--verify", "--quiet", `refs/remotes/${REMOTE}/${name}`])) !== undefined)
        return name;
    return "main";
  }

  async commitOf(ref: string): Promise<string> {
    return this.rev(ref);
  }

  async currentBranch(): Promise<string | undefined> {
    return (await this.try(["symbolic-ref", "--quiet", "--short", "HEAD"])) || undefined;
  }

  async remoteBranches(): Promise<string[]> {
    const main = await this.defaultBranch();
    const out = await this.git(["for-each-ref", "--format=%(refname)", `refs/remotes/${REMOTE}/`]);
    const prefix = `refs/remotes/${REMOTE}/`;
    return out
      .split("\n")
      .filter(Boolean)
      .map((r) => r.slice(prefix.length))
      .filter((b) => b !== "HEAD" && b !== main)
      .sort();
  }

  async mergedInto(branch: string, base: string): Promise<MergeCheck> {
    const tip = await this.rev(`refs/remotes/${REMOTE}/${branch}`);
    const main = await this.rev(`refs/remotes/${REMOTE}/${base}`);
    // 1. Merged with a merge commit or fast-forward: the tip is an ancestor of main.
    if ((await this.try(["merge-base", "--is-ancestor", tip, main])) !== undefined) {
      const after = (await this.git(["rev-list", "--first-parent", "--reverse", main, `^${tip}`])).split("\n");
      const first = after[0];
      if (!first) return { merged: true, how: "merged", commit: tip, authors: await this.authors([tip]) };
      const parent = await this.rev(`${first}^1`);
      if (parent === tip) return { merged: true, how: "merged", commit: tip, authors: await this.authors([tip]) };
      return { merged: true, how: "merged", commit: first, authors: await this.authors([tip, `^${parent}`]) };
    }
    const forkPoint = await this.git(["merge-base", main, tip]);
    const onMain = await this.patchIds(["log", "--no-merges", "-p", "--format=commit %H", `${forkPoint}..${main}`]);
    const authors = await this.authors([tip, `^${forkPoint}`]);
    // 2. Squash merge: the branch's whole change as one commit has the same patch as a main commit (SPK-002).
    const whole = await this.patchIds(["diff-tree", "-p", forkPoint, tip], forkPoint);
    const squashed = whole.size > 0 ? onMain.get([...whole.keys()][0] ?? "") : undefined;
    if (squashed) return { merged: true, how: "squashed", commit: squashed, authors };
    // 3. Rebase merge: every commit has an equivalent on main.
    const cherry = (await this.git(["cherry", main, tip])).split("\n").filter(Boolean);
    const unmatched = cherry.filter((l) => l.startsWith("+")).length;
    if (unmatched === 0) {
      const last = await this.patchIds(["show", "-p", "--format=commit %H", tip]);
      const commit = onMain.get([...last.keys()][0] ?? "") ?? main;
      return { merged: true, how: "rebased", commit, authors };
    }
    return { merged: false, unmatched };
  }

  async mergeBase(base: string, head: string): Promise<string> {
    return this.git(["merge-base", await this.rev(base), await this.rev(head)]);
  }

  async hasRef(ref: string): Promise<boolean> {
    if (ref.startsWith("-")) return false;
    return (await this.try(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`])) !== undefined;
  }

  async changedLines(base: string, head: string): Promise<{ path: string; added: number; removed: number }[]> {
    const out = await this.git(["diff", "--numstat", "-z", "--no-renames", await this.rev(base), await this.rev(head)]);
    const files: { path: string; added: number; removed: number }[] = [];
    for (const record of out.split("\0")) {
      const match = /^(\d+|-)\t(\d+|-)\t(.+)$/s.exec(record.replace(/^\n/, ""));
      if (!match) continue;
      const count = (n: string | undefined) => (n === "-" || n === undefined ? 0 : Number(n));
      files.push({ path: match[3] as string, added: count(match[1]), removed: count(match[2]) });
    }
    return files;
  }

  async checkAttr(paths: string[], attribute: string): Promise<Set<string>> {
    const found = new Set<string>();
    if (paths.length === 0) return found;
    const out = await this.git(["check-attr", "-z", "--stdin", attribute], `${paths.join("\0")}\0`);
    const parts = out.split("\0");
    for (let i = 0; i + 2 < parts.length; i += 3)
      if (parts[i + 2] === "set" || parts[i + 2] === "true") found.add(parts[i] as string);
    return found;
  }

  async deleteRemoteBranch(branch: string): Promise<void> {
    await this.checkName(branch);
    await this.git(["push", "--quiet", REMOTE, "--delete", "--", branch]);
  }

  async syncDefault(): Promise<{ branch: string; pulled: boolean; pruned: string[] }> {
    const before = await this.trackingRefs();
    await this.git(["fetch", "--quiet", "--prune", REMOTE]);
    const after = new Set(await this.trackingRefs());
    const branch = await this.defaultBranch();
    await this.checkName(branch);
    await this.git(["checkout", "--quiet", branch, "--"]);
    const pulled = (await this.try(["pull", "--quiet", "--ff-only", REMOTE, branch])) !== undefined;
    return { branch, pulled, pruned: before.filter((r) => !after.has(r)) };
  }

  private async trackingRefs(): Promise<string[]> {
    const out = await this.git(["for-each-ref", "--format=%(refname:short)", `refs/remotes/${REMOTE}/`]);
    return out.split("\n").filter((r) => r && r !== `${REMOTE}/HEAD` && r !== REMOTE);
  }

  private async rev(ref: string): Promise<string> {
    return this.git(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
  }

  /** Branch names are data (T-12): a name git would not accept as a branch, or one that looks like an option, is refused. */
  private async checkName(branch: string): Promise<void> {
    const ok = !branch.startsWith("-") && (await this.try(["check-ref-format", `refs/heads/${branch}`])) !== undefined;
    if (!ok) throw new SpecGaitError("branch_not_offered", `${branch} is not a valid branch name`);
  }

  /** Distinct author names of the commits in the range, oldest first. */
  private async authors(range: string[]): Promise<string[]> {
    const out = await this.git(["log", "--reverse", "--no-merges", "--format=%an", ...range, "--"]);
    return [...new Set(out.split("\n").filter(Boolean))];
  }

  /**
   * Stable patch ids of the commits a git command prints, keyed by patch id. A diff-tree of two trees prints no
   * commit line, so the caller passes the label to use.
   */
  private async patchIds(args: string[], label?: string): Promise<Map<string, string>> {
    let diff = await this.git(args);
    if (!diff) return new Map();
    if (label && !diff.startsWith("commit ")) diff = `commit ${label}\n${diff}`;
    const out = await this.git(["patch-id", "--stable"], `${diff}\n`);
    const ids = new Map<string, string>();
    for (const line of out.split("\n").filter(Boolean)) {
      const [id, commit] = line.split(" ");
      if (id && commit && !ids.has(id)) ids.set(id, commit);
    }
    return ids;
  }
}

/** A fixed locale for parseable output; no pager, prompt or editor. */
function gitEnv(): NodeJS.ProcessEnv {
  return { ...process.env, LC_ALL: "C", GIT_TERMINAL_PROMPT: "0", GIT_PAGER: "cat", GIT_EDITOR: "true" };
}
