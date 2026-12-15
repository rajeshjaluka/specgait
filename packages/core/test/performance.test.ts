// DS-005 latency budgets for 10,000 artifacts and 50,000 links (NFR-003, NFR-004).
import { openRepo } from "@specgait/core";
import { beforeAll, describe, expect, it } from "vitest";
import { approvedEvents, writeArtifact, writeBaseRepo } from "./support/fixture-writer.ts";
import { RJ, saveContent, tempDir } from "./support/helpers.ts";

const pad = (n: number) => String(n).padStart(3, "0");
let root = "";

beforeAll(() => {
  root = tempDir();
  writeBaseRepo(root);
  const policy = { role: "business-user", policy: "1, overall", membership: ["rajeshjaluka"] };
  const developer = { ...policy, role: "developer" };
  // 10 epics x 10 stories x 49 assertions, each with one eval: 9,910 artifacts.
  // Each assertion: derives_from story, governed_by FND-003. Each eval: derives_from, governed_by, and verifies
  // its own assertion and up to 6 earlier ones in the story. 51,900 links.
  let links = 0;
  const write = (id: string, type: string, folder: string, l: { link: string; target: string }[], role = policy) => {
    links += l.length;
    writeArtifact(root, {
      id,
      type,
      title: id,
      owner: "rajeshjaluka",
      folder,
      versions: [id],
      events: approvedEvents("rajeshjaluka", l, role),
    });
  };
  let evalNumber = 0;
  for (let e = 1; e <= 10; e++) {
    const epic = `EP-${pad(e)}`;
    write(epic, "epic", `epics/ep-${pad(e)}`, []);
    for (let s = 1; s <= 10; s++) {
      const story = `ST-${pad(e)}-${pad(s)}`;
      write(story, "story", `epics/ep-${pad(e)}/stories/${story.toLowerCase()}`, [
        { link: "derives_from", target: epic },
      ]);
      for (let a = 1; a <= 49; a++) {
        const id = `BA-${pad(e)}-${pad(s)}-${pad(a)}`;
        write(id, "assertion", `epics/ep-${pad(e)}/assertions/${id.toLowerCase()}`, [
          { link: "derives_from", target: story },
          { link: "governed_by", target: "FND-003" },
        ]);
        evalNumber++;
        const evalId = `EV-${String(evalNumber).padStart(3, "0")}`;
        const verified = [0, 1, 2, 3, 4, 5, 6]
          .filter((k) => a - k >= 1)
          .map((k) => ({ link: "verifies", target: `BA-${pad(e)}-${pad(s)}-${pad(a - k)}` }));
        write(
          evalId,
          "eval",
          `epics/ep-${pad(e)}/evals/${evalId.toLowerCase()}`,
          [{ link: "derives_from", target: id }, { link: "governed_by", target: "FND-003" }, ...verified],
          developer,
        );
      }
    }
  }
  expect(links).toBeGreaterThanOrEqual(50_000);
}, 300_000);

async function timed<T>(work: () => Promise<T>): Promise<number> {
  const start = performance.now();
  await work();
  return performance.now() - start;
}

// One warm-up run, then the median of 5 timed runs (DS-006 version 4): a single sample on a shared CI runner
// measured runner noise, not SpecGait.
async function medianOf5<T>(work: () => Promise<T>): Promise<number> {
  await work();
  const runs: number[] = [];
  for (let i = 0; i < 5; i++) runs.push(await timed(work));
  runs.sort((a, b) => a - b);
  return runs[2] ?? Number.POSITIVE_INFINITY;
}

describe("DS-005 budgets", () => {
  it("T-11 NFR-004: load, replay and trace within 1,400 ms (1,700 ms budget less 300 ms start-up)", async () => {
    const ms = await medianOf5(async () => {
      const repo = await openRepo(root);
      await repo.trace("BA-005-005-049", "up");
    });
    expect(ms).toBeLessThan(1_400);
  }, 30_000);

  it("T-11 NFR-003: approve with stale propagation within 2,700 ms (3,000 ms budget less 300 ms start-up)", async () => {
    const repo = await openRepo(root);
    await saveContent(repo, "ST-005-005", "Changed");
    await repo.submit("ST-005-005", RJ);
    const ms = await timed(async () => {
      const fresh = await openRepo(root);
      await fresh.decide("ST-005-005", { outcome: "approve", role: "business-user", actor: RJ });
    });
    expect(ms).toBeLessThan(2_700);
  });
});
