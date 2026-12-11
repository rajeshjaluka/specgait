#!/usr/bin/env node
import { run } from "./index.ts";

const result = await run(process.argv.slice(2), { cwd: process.cwd() });
process.stdout.write(`${result.stdout}\n`);
process.exitCode = result.exitCode;
