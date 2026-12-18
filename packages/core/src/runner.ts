// Runs the team's approved test command or agent command (OQ-026 Q4 and Q5). The command comes only from the
// approved WF-001 version, runs without a shell, and may fail (failing tests); only a missing report is an error.
import { execFile } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { SpecGaitError } from "./types.ts";

const THIRTY_MINUTES = 30 * 60 * 1000;

export async function runCommand(command: string[], cwd: string, report: string): Promise<void> {
  const [program, ...args] = command;
  if (!program)
    throw new SpecGaitError("invalid_setting", "The test command is empty", [
      { path: "settings.tests", rule: "command" },
    ]);
  const before = existsSync(report) ? statSync(report).mtimeMs : undefined;
  await new Promise<void>((resolve, reject) => {
    execFile(program, args, { cwd, timeout: THIRTY_MINUTES, maxBuffer: 64 * 1024 * 1024 }, (error) => {
      // A non-zero exit means some tests failed; the report says which. Not starting at all is an error.
      if (error && (error as NodeJS.ErrnoException).code === "ENOENT")
        reject(
          new SpecGaitError("invalid_setting", `${program} was not found`, [
            { path: "settings.tests", rule: "command" },
          ]),
        );
      else if (error?.killed)
        reject(new SpecGaitError("invalid_setting", `${program} ran for more than 30 minutes and was stopped`));
      else resolve();
    });
  });
  if (!existsSync(report) || statSync(report).mtimeMs === before)
    throw new SpecGaitError("not_found", `${program} wrote no new report at ${report}`, [
      { path: "settings.tests", rule: "report" },
    ]);
}
