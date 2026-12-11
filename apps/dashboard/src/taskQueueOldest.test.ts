import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueOldestFlag,
  formatTaskQueueOldestLabel,
  formatTaskQueueOldestResult,
  formatTaskQueueOldestStatus,
  parseTaskQueueOldestView,
} from "./taskQueueOldest";

const oldest = {
  id: "queue-old",
  workflowId: "workflow-old",
  projectId: "project-old",
  taskId: "task-old",
  status: "completed",
  resultStatus: "waiting_for_approval",
  error: null,
  createdAt: "2026-12-10T17:27:49.704Z",
  updatedAt: "2026-12-10T17:28:14.723Z",
  startedAt: "2026-12-10T17:28:08.379Z",
  finishedAt: "2026-12-10T17:28:14.723Z",
};

const later = {
  ...oldest,
  id: "queue-later",
  workflowId: "workflow-later",
  projectId: "project-later",
  taskId: "task-later",
  status: "failed",
  resultStatus: "failed",
  error: "Architecture failed.",
  createdAt: "2026-12-11T09:35:53.310Z",
  updatedAt: "2026-12-11T09:36:00.230Z",
};

const queued = {
  ...oldest,
  id: "queue-new",
  workflowId: "workflow-new",
  projectId: "project-new",
  taskId: "task-new",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T09:41:16.985Z",
  updatedAt: "2026-12-11T09:41:16.985Z",
  startedAt: null,
  finishedAt: null,
};

test("parseTaskQueueOldestView reports that no queue item is recorded", () => {
  const view = parseTaskQueueOldestView([]);
  assert.equal(view.hasItem, false);
  assert.equal(formatTaskQueueOldestFlag(view.hasItem), "No");
  assert.equal(view.reason, "No workflow queue item is recorded");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueOldestLabel(view.oldestQueueItemId), "None");
  assert.equal(formatTaskQueueOldestStatus(view.oldestStatus), "None");
  assert.equal(formatTaskQueueOldestResult(view.oldestResult), "None");
  assert.equal(formatTaskQueueOldestLabel(view.oldestError), "None");
  assert.equal(formatTaskQueueOldestFlag(null), "None");
});

test("parseTaskQueueOldestView reports the earliest created queue item", () => {
  const view = parseTaskQueueOldestView([later, queued, oldest]);
  assert.equal(view.hasItem, true);
  assert.equal(formatTaskQueueOldestFlag(view.hasItem), "Yes");
  assert.equal(view.reason, "A workflow queue item is recorded");
  assert.equal(view.itemCount, 3);
  assert.equal(view.oldestQueueItemId, "queue-old");
  assert.equal(view.oldestWorkflowId, "workflow-old");
  assert.equal(view.oldestTaskId, "task-old");
  assert.equal(view.oldestProjectId, "project-old");
  assert.equal(formatTaskQueueOldestStatus(view.oldestStatus), "Completed");
  assert.equal(formatTaskQueueOldestResult(view.oldestResult), "Waiting for approval");
  assert.equal(formatTaskQueueOldestLabel(view.oldestError), "None");
  assert.equal(formatTaskQueueOldestStatus("running"), "Running");
  assert.equal(formatTaskQueueOldestStatus("queued"), "Queued");
  assert.equal(formatTaskQueueOldestStatus("failed"), "Failed");
  assert.equal(formatTaskQueueOldestResult("completed"), "Completed");
  assert.equal(formatTaskQueueOldestResult("failed"), "Failed");
  assert.equal(formatTaskQueueOldestResult(null), "None");
});

test("parseTaskQueueOldestView keeps the earlier item when creation times match", () => {
  const view = parseTaskQueueOldestView([
    oldest,
    { ...queued, id: "queue-same-time", createdAt: oldest.createdAt },
  ]);
  assert.equal(view.oldestQueueItemId, "queue-old");
  assert.equal(view.itemCount, 2);
});

test("parseTaskQueueOldestView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueOldestView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueOldestView([{ id: "queue-1" }]), /invalid/);
});
