// SPK-003: the ADR-002 history merge driver, as git calls it: node driver.mjs <base> <ours> <theirs>.
// Writes the merged history to <ours>; exits 1 when a person must resolve the conflict.
import { readFileSync, writeFileSync } from "node:fs";
import { mergeHistory } from "../../packages/core/src/history.ts";

const [base, ours, theirs] = process.argv.slice(2);
try {
  writeFileSync(ours, mergeHistory(readFileSync(base, "utf8"), readFileSync(ours, "utf8"), readFileSync(theirs, "utf8")));
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
}
