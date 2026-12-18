// The pull request description (ST-003-006, DS-008 §2): the increment's items, who raised its issues, the tests
// that verify them and the size result, under the repository's own template headings.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Snapshot } from "./repo.ts";
import { latest } from "./state.ts";
import type { SizeResult } from "./types.ts";

const TEMPLATES = ["PULL_REQUEST_TEMPLATE.md", ".github/PULL_REQUEST_TEMPLATE.md", "docs/PULL_REQUEST_TEMPLATE.md"];
const DEFAULT_TEMPLATE = "## Summary\n\n## Tests\n\n## Size\n";

/** The template's sections, in order: each "## " heading with the text under it. */
export function templateSections(root: string): { heading: string; body: string }[] {
  const file = TEMPLATES.map((t) => join(root, t)).find((p) => existsSync(p));
  const text = file ? readFileSync(file, "utf8") : DEFAULT_TEMPLATE;
  const sections: { heading: string; body: string }[] = [];
  for (const line of text.split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line)?.[1];
    if (heading) sections.push({ heading, body: "" });
    else if (sections.length > 0) {
      const last = sections[sections.length - 1] as { heading: string; body: string };
      // Template comments are instructions to the author, not description text.
      if (!/^\s*<!--.*-->\s*$/.test(line)) last.body += `${line}\n`;
    }
  }
  return sections.length > 0 ? sections : templateSectionsOf(DEFAULT_TEMPLATE);
}

function templateSectionsOf(text: string) {
  return text
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => ({ heading: l.slice(3), body: "" }));
}

/**
 * A test's result for the description: its latest recorded result at the branch's commit, else its latest at an
 * older commit, said so; "not run" when none (OQ-026). The source is named, and an LLM's result is marked as one.
 */
export function statusOf(snap: Snapshot, id: string, commit: string | undefined): string {
  const results = (snap.artifacts.get(id)?.stored.entries ?? []).filter((e) => e.action === "test_recorded");
  const here = results.filter((e) => e.commit && commit?.startsWith(e.commit)).at(-1);
  const entry = here ?? results.at(-1);
  if (!entry) return "not run";
  const from =
    entry.source === "file"
      ? "from a test report"
      : entry.source === "tool"
        ? `run by ${entry.runner ?? "the test command"}`
        : entry.source === "llm"
          ? `reported by ${entry.runner ?? entry.agent ?? entry.actor}, an LLM`
          : `recorded by ${entry.actor}`;
  const older = here ? "" : `, at older commit ${entry.commit?.slice(0, 7) ?? "unknown"}`;
  return `${entry.outcome} (${from}${older})`;
}

export interface DescribeInput {
  snap: Snapshot;
  root: string;
  increment: string;
  size: SizeResult;
  /** The commit the increment's branch points at, to pick results for it. */
  commit?: string;
}

export function describe(input: DescribeInput): string {
  const { snap } = input;
  const inc = snap.get(input.increment);
  const items = inc.links.filter((l) => l.type === "implements").map((l) => snap.get(l.target));
  const part = input.size.of > 1 ? ` (part ${input.size.part} of ${input.size.of})` : "";
  const summary = [`${inc.id}${part} implements:`, "", ...items.map((i) => `- ${i.id} ${i.title} (${i.type})`)];
  // Whose feedback this addresses: the people (or agents) who recorded its issues.
  const raisedBy = items
    .filter((i) => i.type === "issue")
    .map((i) => {
      const first = i.stored.entries.find((e) => e.action === "created");
      return `- ${i.id} raised by ${first?.actor ?? i.owner}${first?.kind === "agent" ? " (agent)" : ""}`;
    });
  if (raisedBy.length > 0) summary.push("", "Feedback addressed:", "", ...raisedBy);
  // What verifies the items: evals or tests linked by verifies to an item or to one of a story's assertions.
  const targets = new Set(items.map((i) => i.id));
  for (const a of snap.artifacts.values())
    if (a.type === "assertion" && a.links.some((l) => l.type === "derives_from" && targets.has(l.target)))
      targets.add(a.id);
  // Plus any item or assertion with results of its own (tests named by its ID, OQ-026 Q2).
  const tests = [...snap.artifacts.values()]
    .filter(
      (s) =>
        latest(s).status !== "parked" &&
        (s.links.some((l) => l.type === "verifies" && targets.has(l.target)) ||
          (targets.has(s.id) && s.stored.entries.some((e) => e.action === "test_recorded"))),
    )
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((s) => `- ${s.id} ${s.title}: ${statusOf(snap, s.id, input.commit)}`);
  const testLines = tests.length > 0 ? tests : ["- No test or eval verifies these items yet."];
  const s = input.size;
  const sizeLines = [
    `${s.changedLines} of ${s.budget} changed lines${s.over ? " (over budget)" : ""}.`,
    ...(s.reason ? [`Reason: ${s.reason}`] : []),
    ...(s.excluded.length > 0 ? [`Excluded: ${s.excluded.map((f) => f.path).join(", ")}`] : []),
  ];
  const sections = templateSections(input.root);
  const has = (name: string) => sections.some((x) => x.heading.toLowerCase() === name);
  const out: string[] = [];
  for (const section of sections) {
    out.push(`## ${section.heading}`, "");
    const name = section.heading.toLowerCase();
    if (name === "summary") {
      out.push(...summary, "");
      if (!has("tests")) out.push("Tests and evals:", "", ...testLines, "");
      if (!has("size")) out.push(`Size: ${sizeLines.join(" ")}`, "");
    } else if (name === "tests") out.push(...testLines, "");
    else if (name === "size") out.push(...sizeLines, "");
    else if (name === "related issues" && raisedBy.length > 0) out.push(...raisedBy, "");
    const body = section.body.trim();
    if (body) out.push(body, "");
  }
  return `${out.join("\n").trimEnd()}\n`;
}
