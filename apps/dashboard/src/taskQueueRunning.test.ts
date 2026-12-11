import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueRunningFlag,
  formatTaskQueueRunningLabel,
  formatTaskQueueRunningStatus,
  parseTaskQueueRunningView,
} from "./taskQueueRunning";

const queued = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "queued",
  resultStatus: null,
  error: null,
  createdAt: "2026-12-11T09:00:00.000Z",
  updatedAt: "2026-12-11T09:00:00.000Z",
  startedAt: null,
  finishedAt: null,
};

const running = {
  ...queued,
  id: "queue-running",
  workflowId: "workflow-running",
  taskId: "task-running",
  status: "running",
  startedAt: "2026-12-11T09:01:00.000Z",
};

const completed = {
  ...queued,
  id: "queue-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
};

test("parseTaskQueueRunningView reports that no queue item is running", () => {
  const view = parseTaskQueueRunningView([]);
  assert.equal(view.running, false);
  assert.equal(formatTaskQueueRunningFlag(view.running), "No");
  assert.equal(view.reason, "No workflow queue item is running");
  assert.equal(view.runningCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueRunningLabel(view.runningQueueItemId), "None");
  assert.equal(formatTaskQueueRunningStatus(view.runningStatus), "None");
  assert.equal(formatTaskQueueRunningFlag(null), "None");
});

test("parseTaskQueueRunningView reports a running queue item", () => {
  const view = parseTaskQueueRunningView([completed, running, queued]);
  assert.equal(view.running, true);
  assert.equal(formatTaskQueueRunningFlag(view.running), "Yes");
  assert.equal(view.reason, "A workflow queue item is running");
  assert.equal(view.runningCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningQueueItemId, "queue-running");
  assert.equal(view.runningWorkflowId, "workflow-running");
  assert.equal(view.runningTaskId, "task-running");
  assert.equal(formatTaskQueueRunningStatus(view.runningStatus), "Running");
  assert.equal(formatTaskQueueRunningStatus("queued"), "Queued");
  assert.equal(formatTaskQueueRunningStatus("completed"), "Completed");
  assert.equal(formatTaskQueueRunningStatus("failed"), "Failed");
});

test("parseTaskQueueRunningView ignores queued and completed items when deciding whether a queue item is running", () => {
  const view = parseTaskQueueRunningView([completed, queued]);
  assert.equal(view.running, false);
  assert.equal(view.reason, "No workflow queue item is running");
  assert.equal(view.runningCount, 0);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningQueueItemId, null);
});

test("parseTaskQueueRunningView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueRunningView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueRunningView([{ id: "queue-1" }]), /invalid/);
});
