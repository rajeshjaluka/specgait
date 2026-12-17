// The only module that reads or writes artifact folders (ADR-004 boundary rule).
import {
  appendFileSync,
  closeSync,
  type Dirent,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { sha256 } from "./hash.ts";
import { parseYaml } from "./safe-yaml.ts";
import { type HistoryEntry, SpecGaitError } from "./types.ts";

export const MAX_VERSION_BYTES = 1_000_000;
export const MAX_HISTORY_BYTES = 10_000_000;
const SKIP = new Set(["node_modules", "schemas", "packages", "scripts", "templates"]);

/** Version files are Markdown, except the workflow definition, whose content is data (ADR-005). */
export type FileFormat = "md" | "yaml";
export const formatOf = (type: string): FileFormat => (type === "workflow" ? "yaml" : "md");
const HEADER_KEYS = ["id", "type", "title", "version", "owner"] as const;

export interface VersionHeader {
  id: string;
  type: string;
  title: string;
  version: number;
  owner: string;
}

export interface StoredVersion {
  number: number;
  text: string;
  header: VersionHeader;
  content: string;
}

export interface StoredArtifact {
  id: string;
  folder: string;
  versions: StoredVersion[];
  lines: string[];
  entries: HistoryEntry[];
  hasDraft: boolean;
}

export function versionText(header: VersionHeader, content: string, format: FileFormat = "md"): string {
  if (format === "yaml") {
    const title = JSON.stringify(header.title);
    return `id: ${header.id}\ntype: ${header.type}\ntitle: ${title}\nversion: ${header.version}\nowner: ${header.owner}\n${content.replace(/\n*$/, "")}\n`;
  }
  return `---\nid: ${header.id}\ntype: ${header.type}\ntitle: ${header.title}\nversion: ${header.version}\nowner: ${header.owner}\n---\n\n${content}\n`;
}

/**
 * Splits a YAML version (ADR-005): the header fields sit at the top of the document. The whole text goes
 * through the safe YAML parser (T-5); the content is the text without the header lines.
 */
export function splitYaml(text: string, where: string): { header: Record<string, unknown>; body: string } {
  const parsed = parseYaml(text, where);
  const all = (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, unknown>;
  const header = Object.fromEntries(HEADER_KEYS.filter((k) => k in all).map((k) => [k, all[k]]));
  const headerLine = new RegExp(`^(${HEADER_KEYS.join("|")}):.*$`);
  const body = text
    .split("\n")
    .filter((line) => !headerLine.test(line))
    .join("\n")
    .replace(/\n*$/, "");
  return { header, body };
}

export function splitVersion(text: string, where: string, format: FileFormat) {
  return format === "yaml" ? splitYaml(text, where) : splitFrontMatter(text, where);
}

/**
 * The headers SpecGait writes are plain "key: value" lines. Reading those directly is about 50 times faster than
 * the YAML parser (DS-005 load budget). Anything else, such as quotes, lists, anchors, tags or a colon in a
 * value, returns undefined and goes to the safe YAML parser, so T-5's protections still apply.
 */
function plainHeader(text: string): Record<string, unknown> | undefined {
  const header: Record<string, unknown> = {};
  for (const line of text.split("\n")) {
    const match = /^([a-z_]+): ([A-Za-z0-9][A-Za-z0-9 _.,()/@+-]*)$/.exec(line);
    if (!match) return undefined;
    const [, key, value] = match as unknown as [string, string, string];
    if (key in header || value.endsWith(" ")) return undefined;
    // Leave anything YAML might read as other than a string or a plain integer (1.5, 0x1F, true, null) to YAML.
    if (/^[0-9]/.test(value) && !/^(0|[1-9][0-9]{0,8})$/.test(value)) return undefined;
    if (/^(true|false|null|yes|no|on|off|y|n)$/i.test(value)) return undefined;
    header[key] = /^(0|[1-9][0-9]{0,8})$/.test(value) ? Number(value) : value;
  }
  return header;
}

/** Splits a Markdown file into its YAML header and its body. */
export function splitFrontMatter(text: string, where: string): { header: Record<string, unknown>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!match) return { header: {}, body: text };
  const header = plainHeader(match[1] ?? "") ?? parseYaml(match[1] ?? "", where);
  return {
    header: (header ?? {}) as Record<string, unknown>,
    body: (match[2] ?? "").replace(/^\n/, "").replace(/\n$/, ""),
  };
}

/** Artifact folders (those holding history.jsonl) with their file names, found in one pass. */
function findFolders(dir: string, found: { folder: string; files: string[] }[]): void {
  let entries: Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  const files = entries.filter((e) => e.isFile()).map((e) => e.name);
  if (files.includes("history.jsonl")) found.push({ folder: dir, files });
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".") || SKIP.has(entry.name)) continue;
    findFolders(join(dir, entry.name), found);
  }
}

function readLimited(path: string, limit: number): string {
  // One open, then the size of the open file, so an oversized file is refused before it is read (T-5).
  const fd = openSync(path, "r");
  try {
    if (fstatSync(fd).size > limit) {
      throw new SpecGaitError("invalid_field", `${path} is larger than ${limit} bytes`, [{ path, rule: "size" }]);
    }
    return readFileSync(fd, "utf8");
  } finally {
    closeSync(fd);
  }
}

export function loadArtifacts(root: string): StoredArtifact[] {
  const folders: { folder: string; files: string[] }[] = [];
  findFolders(root, folders);
  return folders.map(({ folder, files }) => loadFolder(root, folder, files));
}

/** Loads one artifact folder, or undefined when it holds no history (used to read WF-001 first, ADR-005). */
export function loadOneFolder(root: string, folder: string): StoredArtifact | undefined {
  let files: string[];
  try {
    files = readdirSync(folder, { withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => e.name);
  } catch {
    return undefined;
  }
  return files.includes("history.jsonl") ? loadFolder(root, folder, files) : undefined;
}

function loadFolder(root: string, folder: string, files: string[]): StoredArtifact {
  const where = relative(root, folder);
  const versions: StoredVersion[] = [];
  for (const name of files) {
    const match = /^v(\d+)\.(md|yaml)$/.exec(name);
    if (!match) continue;
    const text = readLimited(join(folder, name), MAX_VERSION_BYTES);
    const { header, body } = splitVersion(text, `${where}/${name}`, match[2] as FileFormat);
    versions.push({ number: Number(match[1]), text, header: header as unknown as VersionHeader, content: body });
  }
  versions.sort((a, b) => a.number - b.number);
  const historyText = readLimited(join(folder, "history.jsonl"), MAX_HISTORY_BYTES);
  const lines = historyText.split("\n").filter((l) => l.length > 0);
  const entries = lines.map((line, index) => {
    try {
      return JSON.parse(line) as HistoryEntry;
    } catch {
      throw new SpecGaitError("history_chain_broken", `${where}/history.jsonl line ${index + 1} is not JSON`);
    }
  });
  const id = versions[0]?.header.id ?? where;
  return { id, folder, versions, lines, entries, hasDraft: files.includes("draft.md") || files.includes("draft.yaml") };
}

/** Resolves a folder inside the repository and refuses anything outside it (DS-004 T-6). */
export function insideRepo(root: string, path: string): string {
  const full = resolve(root, path);
  const base = resolve(root);
  if (full !== base && !full.startsWith(base + sep)) {
    throw new SpecGaitError("invalid_field", `${path} is outside the repository`, [
      { path: "id", rule: "inside repository" },
    ]);
  }
  return full;
}

/** Writes a new immutable version file; refuses to overwrite one. Returns its text. */
export function writeVersion(folder: string, header: VersionHeader, content: string): string {
  const format = formatOf(header.type);
  const text = versionText(header, content, format);
  if (Buffer.byteLength(text, "utf8") > MAX_VERSION_BYTES) {
    throw new SpecGaitError("invalid_field", `Content is larger than ${MAX_VERSION_BYTES} bytes`, [
      { path: "content", rule: "size" },
    ]);
  }
  mkdirSync(folder, { recursive: true });
  const path = join(folder, `v${header.version}.${format}`);
  if (existsSync(path)) throw new SpecGaitError("invalid_field", `${path} already exists; versions are immutable`);
  writeFileSync(path, text);
  return text;
}

/** Appends one history line, chained to the last line on disk. Never rewrites earlier lines. */
export function appendHistory(folder: string, entry: Omit<HistoryEntry, "seq" | "prev">): HistoryEntry {
  mkdirSync(folder, { recursive: true });
  const path = join(folder, "history.jsonl");
  const text = existsSync(path) ? readFileSync(path, "utf8") : "";
  const existing = text.split("\n").filter((l) => l.length > 0);
  const last = existing.at(-1);
  const written = {
    seq: existing.length + 1,
    ...entry,
    prev: last === undefined ? null : sha256(last),
  } as HistoryEntry;
  const separator = text.length > 0 && !text.endsWith("\n") ? "\n" : "";
  appendFileSync(path, `${separator}${JSON.stringify(written)}\n`);
  return written;
}

export const draftPath = (folder: string, format: FileFormat = "md") => join(folder, `draft.${format}`);

export function writeDraftIfMissing(folder: string, text: string, format: FileFormat = "md"): string {
  const path = draftPath(folder, format);
  if (!existsSync(path)) writeFileSync(path, text);
  return path;
}

export function readDraft(folder: string, format: FileFormat = "md"): string | undefined {
  const path = draftPath(folder, format);
  return existsSync(path) ? readLimited(path, MAX_VERSION_BYTES) : undefined;
}

export function removeDraft(folder: string, format: FileFormat = "md"): void {
  const path = draftPath(folder, format);
  if (existsSync(path)) unlinkSync(path);
}
