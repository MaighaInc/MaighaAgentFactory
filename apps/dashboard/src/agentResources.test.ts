import assert from "node:assert/strict";
import test from "node:test";
import {
  formatAgentResourceStatus,
  parseAgentResource,
  parseAgentResourceList,
} from "./agentResources";

const idle = {
  agentId: "architect",
  name: "Architect Agent",
  status: "idle",
  activeCount: 0,
  completedCount: 4,
  allocations: [],
};

const busy = {
  agentId: "developer",
  name: "Developer Agent",
  status: "busy",
  activeCount: 1,
  completedCount: 2,
  allocations: [
    {
      id: "allocation-1",
      projectId: "project-1",
      taskId: "task-1",
      startedAt: "2026-12-10T16:00:00.000Z",
    },
  ],
};

test("parseAgentResource reads an idle agent", () => {
  const record = parseAgentResource(idle);
  assert.equal(record.status, "idle");
  assert.equal(record.completedCount, 4);
  assert.equal(formatAgentResourceStatus(record.status), "Idle");
  assert.deepEqual(record.allocations, []);
});

test("parseAgentResource reads a busy agent allocation", () => {
  const record = parseAgentResource(busy);
  assert.equal(record.status, "busy");
  assert.equal(record.activeCount, 1);
  assert.equal(record.allocations[0]?.taskId, "task-1");
  assert.equal(formatAgentResourceStatus(record.status), "Busy");
});

test("parseAgentResourceList reads agent resource usage", () => {
  const records = parseAgentResourceList({ agents: [idle, busy] });
  assert.equal(records.length, 2);
  assert.equal(records[1]?.agentId, "developer");
});

test("parseAgentResource rejects an invalid payload", () => {
  assert.throws(() => parseAgentResource({ agentId: "architect" }), /invalid/);
});

test("parseAgentResourceList rejects an invalid collection", () => {
  assert.throws(() => parseAgentResourceList({ agents: [{ agentId: "architect" }] }), /invalid/);
});
