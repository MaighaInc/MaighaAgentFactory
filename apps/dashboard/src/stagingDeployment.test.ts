import assert from "node:assert/strict";
import test from "node:test";
import { formatStagingRunning, parseStagingDeployment } from "./stagingDeployment";

const stored = {
  projectId: "project-1",
  taskId: "task-1",
  workflowId: "workflow-1",
  containerName: "maigha-factory-staging-task-1",
  containerId: "abc123",
  image: "127.0.0.1:3803/maigha-factory-task-1:latest",
  hostPort: 3804,
  running: true,
  createdAt: "2026-12-10T16:00:00.000Z",
  updatedAt: "2026-12-10T16:01:00.000Z",
};

test("parseStagingDeployment reads a stored staging deployment", () => {
  const record = parseStagingDeployment(stored);
  assert.equal(record.containerName, "maigha-factory-staging-task-1");
  assert.equal(record.hostPort, 3804);
  assert.equal(record.running, true);
  assert.equal(formatStagingRunning(record.running), "Yes");
});

test("parseStagingDeployment keeps a stopped staging deployment", () => {
  const record = parseStagingDeployment({ ...stored, running: false });
  assert.equal(record.running, false);
  assert.equal(formatStagingRunning(record.running), "No");
});

test("parseStagingDeployment rejects an invalid payload", () => {
  assert.throws(() => parseStagingDeployment({ containerName: "missing-fields" }), /invalid/);
});
