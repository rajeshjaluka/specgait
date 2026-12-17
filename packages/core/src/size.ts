// The review-size check (ST-003-005, DS-008 §3): added plus removed lines from the merge base, less excluded
// paths. Over budget is a warning, never a refusal (OQ-016).
import type { GitReader } from "./git.ts";
import type { FileLines, SizeResult } from "./types.ts";

const LARGEST = 5;
/** The settings entry that means "paths git marks linguist-generated" (OQ-019). */
export const GENERATED = "linguist-generated";

/** A glob as a regular expression: ** crosses folders, * and ? do not. A pattern without / matches a file name anywhere. */
export function globMatcher(pattern: string): (path: string) => boolean {
  let source = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i] as string;
    if (c === "*" && pattern[i + 1] === "*") {
      const slash = pattern[i + 2] === "/";
      source += slash ? "(?:.*/)?" : ".*";
      i += slash ? 2 : 1;
    } else if (c === "*") source += "[^/]*";
    else if (c === "?") source += "[^/]";
    else source += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  const re = new RegExp(`^${source}$`);
  const anywhere = !pattern.includes("/");
  return (path) => re.test(path) || (anywhere && re.test(path.slice(path.lastIndexOf("/") + 1)));
}

export interface SizeInput {
  git: GitReader;
  base: string;
  head: string;
  budget: number;
  exclude: string[];
  stories: string[];
  /** SpecGait's own records (artifact folders) are left out of the count (the owner's choice, Dec 17, 2026). */
  isRecord?: (path: string) => boolean;
}

export async function measure(input: SizeInput): Promise<Omit<SizeResult, "increment" | "part" | "of" | "reason">> {
  const { git } = input;
  const from = await git.mergeBase(input.base, input.head);
  const files = await git.changedLines(from, input.head);
  const patterns = input.exclude.filter((p) => p !== GENERATED).map(globMatcher);
  const generated = input.exclude.includes(GENERATED)
    ? await git.checkAttr(
        files.map((f) => f.path),
        GENERATED,
      )
    : new Set<string>();
  const excluded: FileLines[] = [];
  const counted: FileLines[] = [];
  const records: FileLines[] = [];
  const skip = (path: string) => generated.has(path) || patterns.some((m) => m(path));
  for (const f of files) (input.isRecord?.(f.path) ? records : skip(f.path) ? excluded : counted).push(f);
  const changedLines = counted.reduce((n, f) => n + f.added + f.removed, 0);
  const over = changedLines > input.budget;
  const largest = [...counted]
    .sort((a, b) => b.added + b.removed - (a.added + a.removed) || a.path.localeCompare(b.path))
    .slice(0, LARGEST);
  // Git can't tell which story a line belongs to, so each story's share is an even estimate (BA-003-005-003).
  const suggestedSplit =
    over && input.stories.length > 1
      ? input.stories.map((s) => ({ stories: [s], estimatedLines: Math.ceil(changedLines / input.stories.length) }))
      : [];
  return { changedLines, budget: input.budget, over, excluded, records, largest, suggestedSplit };
}
