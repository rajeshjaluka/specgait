// Rebuilds every fixture under fixtures/ from packages/core/test/support/fixture-writer.ts.
// Run with `pnpm fixtures`; CI fails if the committed fixtures differ from the rebuilt ones.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { FIXTURES, REPO_ROOT } from "../packages/core/test/support/fixture-writer.ts";

for (const [name, fixture] of Object.entries(FIXTURES)) {
  const root = join(REPO_ROOT, "fixtures", name);
  rmSync(root, { recursive: true, force: true });
  fixture.write(root);
  console.log(`fixtures/${name} (${fixture.evals.join(", ")})`);
}
