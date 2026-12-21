// ST-007 Keep an append-only history, and the ADR-002 merge driver
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { mergeHistory } from "@specgait/core";
import { describe, expect, it } from "vitest";
import { agent, approve, approvedChain, codeOf, emptyRepo, RJ, saveContent } from "./support/helpers.ts";

// Created through the engine with WF-001, which numbers every type on its own (version 5, EP-004).
const assertionHistory = (path: string) => join(path, "assertions/ba-001/history.jsonl");

describe("ST-007 Keep an append-only history", () => {
  it("BA-037 records actor, time, action and the version affected for every kind of action", async () => {
    const repo = await emptyRepo();
    const { story, assertion } = await approvedChain(repo);
    await saveContent(repo, assertion, "v2");
    await repo.submit(assertion, RJ);
    await repo.decide(assertion, { outcome: "return", role: "business-user", feedback: "Fix", actor: RJ });
    await repo.decide(assertion, { outcome: "park", role: "business-user", reason: "Later", actor: RJ });
    await repo.reactivate(assertion, RJ);
    await repo.unlink(assertion, "derives_from", story, RJ);
    const actions = (await repo.history(assertion)).map((e) => e.action);
    for (const action of [
      "created",
      "linked",
      "submitted",
      "approved",
      "saved",
      "returned",
      "parked",
      "reactivated",
      "unlinked",
    ]) {
      expect(actions).toContain(action);
    }
    for (const entry of await repo.history(assertion)) {
      expect(entry.actor).toBe(RJ.name);
      expect(entry.at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it("BA-038 detects an edited or deleted history line", async () => {
    const repo = await emptyRepo();
    await approvedChain(repo);
    const file = assertionHistory(repo.path);
    const lines = readFileSync(file, "utf8").trimEnd().split("\n");
    writeFileSync(file, `${[lines[0], ...lines.slice(2)].join("\n")}\n`);
    const result = await repo.check();
    expect(result.problems).toContainEqual(
      expect.objectContaining({ id: "BA-001", code: "history_chain_broken" }),
    );
  });

  it("BA-039 lists history in time order, marking user or agent", async () => {
    const repo = await emptyRepo();
    const { assertion } = await approvedChain(repo);
    await saveContent(repo, assertion, "agent edit", agent("1.3"));
    const history = await repo.history(assertion);
    const times = history.map((e) => e.at);
    expect([...times].sort()).toEqual(times);
    expect(history.at(-1)?.kind).toBe("agent");
    expect(history[0]?.kind).toBe("user");
  });

  it("BA-040 records the agent's identity and the workflow step", async () => {
    const repo = await emptyRepo();
    const epic = await repo.create({ type: "epic", title: "E", owner: RJ.name, actor: agent("1.1") });
    expect((await repo.history(epic.id))[0]).toMatchObject({ kind: "agent", agent: "claude-code", step: "1.1" });
  });
});

describe("ADR-002 history merge driver", () => {
  async function forked() {
    const repo = await emptyRepo();
    const { assertion } = await approvedChain(repo);
    const base = readFileSync(assertionHistory(repo.path), "utf8");
    return { repo, assertion, base };
  }

  it("ADR-002 keeps both sides unchanged and closes them with a merged entry", async () => {
    const { repo, assertion, base } = await forked();
    await repo.link(assertion, "governed_by", "FND-003", RJ);
    const ours = readFileSync(assertionHistory(repo.path), "utf8");
    writeFileSync(assertionHistory(repo.path), base);
    await saveContent(repo, assertion, "theirs");
    const theirs = readFileSync(assertionHistory(repo.path), "utf8");
    const merged = mergeHistory(base, ours, theirs);
    const lines = merged.trimEnd().split("\n");
    for (const line of [...ours.trimEnd().split("\n"), ...theirs.trimEnd().split("\n")]) {
      expect(lines).toContain(line);
    }
    expect(JSON.parse(lines.at(-1) ?? "{}")).toMatchObject({ action: "merged" });
    writeFileSync(assertionHistory(repo.path), merged);
    expect((await repo.check()).problems).toEqual([]);
  });

  it("ADR-002 refuses a merge whose replay breaks a rule", async () => {
    const { repo, assertion, base } = await forked();
    await saveContent(repo, assertion, "ours");
    await repo.submit(assertion, RJ);
    await approve(repo, assertion, RJ.name, "business-user");
    const ours = readFileSync(assertionHistory(repo.path), "utf8");
    // Switch to the other branch: its history is the base and it has no v2.md yet.
    writeFileSync(assertionHistory(repo.path), base);
    rmSync(join(assertionHistory(repo.path), "../v2.md"));
    await saveContent(repo, assertion, "theirs");
    await repo.submit(assertion, RJ);
    await approve(repo, assertion, RJ.name, "business-user");
    const theirs = readFileSync(assertionHistory(repo.path), "utf8");
    expect(codeOf(() => mergeHistory(base, ours, theirs))).toBe("merge_conflict");
  });
});
