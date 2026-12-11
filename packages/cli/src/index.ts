// The specgait command (DS-002 section 4). Phase 5 stub: run() reports not_implemented.
export interface RunResult {
  stdout: string;
  exitCode: number;
}

/** Runs one command in-process. argv excludes "node" and the script name. */
export async function run(argv: string[], options: { cwd: string; env?: Record<string, string> }): Promise<RunResult> {
  const result = {
    ok: false,
    error: { code: "not_implemented", message: `specgait ${argv[0] ?? ""} is not built yet (Phase 6)`, fields: [] },
  };
  void options;
  return { stdout: JSON.stringify(result), exitCode: 1 };
}
