// ST-001-001 Create and version artifacts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sha256 } from "./support/fixture-writer.ts";
import { emptyRepo, RJ, refused, saveContent } from "./support/helpers.ts";

describe("ST-001-001 Create and version artifacts", () => {
  it("BA-001-001-001 creates version 1 as draft with a unique ID that is never reused, and records the actor", async () => {
    const repo = await emptyRepo();
    const first = await repo.create({ type: "epic", title: "First", owner: RJ.name, actor: RJ });
    const second = await repo.create({ type: "epic", title: "Second", owner: RJ.name, actor: RJ });
    expect(first).toMatchObject({ id: "EP-001", version: 1, status: "draft" });
    expect(second.id).toBe("EP-002");
    await repo.decide(first.id, { outcome: "park", role: "business-user", reason: "Not now", actor: RJ });
    const third = await repo.create({ type: "epic", title: "Third", owner: RJ.name, actor: RJ });
    expect(third.id).toBe("EP-003");
    const [created] = await repo.history(first.id);
    expect(created).toMatchObject({ action: "created", actor: RJ.name, kind: "user", version: 1 });
  });

  it("BA-001-001-002 saves changed content as the next version and keeps earlier versions unchanged", async () => {
    const repo = await emptyRepo();
    const epic = await repo.create({ type: "epic", title: "Epic", owner: RJ.name, content: "One", actor: RJ });
    const v1Before = await repo.show(epic.id, 1);
    const saved = await saveContent(repo, epic.id, "Two");
    expect(saved.version).toBe(2);
    const v1After = await repo.show(epic.id, 1);
    expect(v1After.content).toBe(v1Before.content);
    expect(v1After.hash).toBe(v1Before.hash);
    expect((await repo.show(epic.id, 2)).content).toContain("Two");
    expect(await repo.diff(epic.id, 1, 2)).toContain("Two");
  });

  it("BA-001-001-003 rejects a missing type, title or owner, or an undeclared type, naming each invalid field", async () => {
    const repo = await emptyRepo();
    const missing = await refused(repo.create({ type: "epic", title: "", owner: "", actor: RJ }), "invalid_field");
    expect(missing.fields.map((f) => f.path).sort()).toEqual(["owner", "title"]);
    const undeclared = await refused(
      repo.create({ type: "spaceship", title: "T", owner: RJ.name, actor: RJ }),
      "unknown_type",
    );
    expect(undeclared.fields.map((f) => f.path)).toEqual(["type"]);
  });

  it("BA-001-001-004 reads a saved version back unchanged, with the hash covering the whole version file", async () => {
    const repo = await emptyRepo();
    const epic = await repo.create({ type: "epic", title: "Epic", owner: RJ.name, content: "Exact text", actor: RJ });
    const shown = await repo.show(epic.id, 1);
    const file = readFileSync(join(repo.path, "epics", "ep-001", "v1.md"), "utf8");
    expect(shown.content).toContain("Exact text");
    expect(shown.hash).toBe(sha256(file));
    expect(shown.hashMatches).toBe(true);
  });
});
