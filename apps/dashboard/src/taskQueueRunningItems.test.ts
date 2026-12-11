import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueRunningItems,
  formatTaskQueueRunningItemsFlag,
  formatTaskQueueRunningItemsLabel,
  formatTaskQueueRunningItemsStatus,
  parseTaskQueueRunningItemsView,
} from "./taskQueueRunningItems";

const completed = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "completed",
  resultStatus: "waiting_for_approval",
  error: null,
  createdAt: "2026-12-10T17:27:49.704Z",
  updatedAt: "2026-12-10T17:28:14.723Z",
  startedAt: "2026-12-10T17:28:08.379Z",
  finishedAt: "2026-12-10T17:28:14.723Z",
};

const queued = {
  ...completed,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T11:01:31.620Z",
  updatedAt: "2026-12-11T11:01:31.620Z",
  startedAt: null,
  finishedAt: null,
};

const running = {
  ...queued,
  id: "queue-3",
  workflowId: "workflow-3",
  projectId: "project-3",
  taskId: "task-3",
  status: "running",
  startedAt: "2026-12-11T11:02:00.000Z",
};

const laterRunning = {
  ...running,
  id: "queue-4",
  workflowId: "workflow-4",
  projectId: "project-4",
  taskId: "task-4",
};

test("parseTaskQueueRunningItemsView reports that no running item is recorded", () => {
  const view = parseTaskQueueRunningItemsView([completed, queued]);
  assert.equal(view.hasRunning, false);
  assert.equal(formatTaskQueueRunningItemsFlag(view.hasRunning), "No");
  assert.equal(view.reason, "No running workflow queue item is recorded");
  assert.equal(view.itemCount, 2);
  assert.equal(view.runningCount, 0);
  assert.equal(formatTaskQueueRunningItemsLabel(view.firstQueueItemId), "None");
  assert.equal(formatTaskQueueRunningItemsLabel(view.lastQueueItemId), "None");
  assert.equal(formatTaskQueueRunningItems(view.items), "None");
  assert.equal(formatTaskQueueRunningItemsFlag(null), "None");
});

test("parseTaskQueueRunningItemsView lists running items in submission order", () => {
  const view = parseTaskQueueRunningItemsView([completed, running, queued, laterRunning]);
  assert.equal(view.hasRunning, true);
  assert.equal(formatTaskQueueRunningItemsFlag(view.hasRunning), "Yes");
  assert.equal(view.reason, "Running workflow queue items are recorded");
  assert.equal(view.itemCount, 4);
  assert.equal(view.runningCount, 2);
  assert.equal(view.firstQueueItemId, "queue-3");
  assert.equal(view.lastQueueItemId, "queue-4");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-3", "queue-4"]);
  assert.equal(formatTaskQueueRunningItems(view.items), "1. Running queue-3\n2. Running queue-4");
  assert.equal(formatTaskQueueRunningItemsStatus("queued"), "Queued");
  assert.equal(formatTaskQueueRunningItemsStatus("completed"), "Completed");
  assert.equal(formatTaskQueueRunningItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueRunningItemsStatus(null), "None");
  assert.equal(view.items[1].projectId, "project-4");
});

test("parseTaskQueueRunningItemsView ignores a queued item that has not started", () => {
  const view = parseTaskQueueRunningItemsView([queued, running]);
  assert.equal(view.runningCount, 1);
  assert.equal(view.firstQueueItemId, "queue-3");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-3"]);
});

test("parseTaskQueueRunningItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueRunningItemsView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueRunningItemsView([{ id: "queue-1" }]), /invalid/);
});
