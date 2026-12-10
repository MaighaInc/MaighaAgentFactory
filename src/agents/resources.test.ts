import assert from "node:assert/strict";
import test from "node:test";
import { openProjectStore } from "../projects/store.js";
import { getAgentResource, listAgentResources, withAgentResource } from "./resources.js";

test("withAgentResource marks an agent busy and then records the completed allocation", async () => {
  const projects = openProjectStore(":memory:");
  try {
    const idle = listAgentResources(projects);
    assert.equal(idle.length, 4);
    assert.equal(idle.every((agent) => agent.status === "idle" && agent.activeCount === 0 && agent.completedCount === 0), true);

    let observedBusy = false;
    const result = await withAgentResource(projects, "architect", "project-1", "task-1", async () => {
      const during = getAgentResource(projects, "architect");
      observedBusy = during?.status === "busy" && during.activeCount === 1 && during.allocations[0]?.taskId === "task-1";
      return "done";
    });

    assert.equal(result, "done");
    assert.equal(observedBusy, true);
    const after = getAgentResource(projects, "architect");
    assert.equal(after?.status, "idle");
    assert.equal(after?.activeCount, 0);
    assert.equal(after?.completedCount, 1);
    assert.equal(getAgentResource(projects, "missing"), undefined);
  } finally {
    projects.close();
  }
});

test("withAgentResource releases the agent when the action fails", async () => {
  const projects = openProjectStore(":memory:");
  try {
    await assert.rejects(
      () =>
        withAgentResource(projects, "developer", "project-1", "task-1", async () => {
          throw new Error("repair failed");
        }),
      /repair failed/,
    );
    const after = getAgentResource(projects, "developer");
    assert.equal(after?.status, "idle");
    assert.equal(after?.completedCount, 1);
  } finally {
    projects.close();
  }
});

test("opening the store releases agent allocations left active by a previous process", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const directory = mkdtempSync(join(tmpdir(), "maigha-agent-resources-"));
  const databasePath = join(directory, "factory.sqlite");
  try {
    const first = openProjectStore(databasePath);
    first.allocateAgentResource("qa", "project-1", "task-1");
    assert.equal(getAgentResource(first, "qa")?.status, "busy");
    first.close();

    const second = openProjectStore(databasePath);
    const restored = getAgentResource(second, "qa");
    assert.equal(restored?.status, "idle");
    assert.equal(restored?.activeCount, 0);
    assert.equal(restored?.completedCount, 1);
    second.close();
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
