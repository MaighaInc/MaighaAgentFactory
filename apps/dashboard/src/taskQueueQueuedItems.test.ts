import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueQueuedItems,
  formatTaskQueueQueuedItemsFlag,
  formatTaskQueueQueuedItemsLabel,
  formatTaskQueueQueuedItemsStatus,
  parseTaskQueueQueuedItemsView,
} from "./taskQueueQueuedItems";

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

const firstQueued = {
  ...completed,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T10:46:53.494Z",
  updatedAt: "2026-12-11T10:46:53.494Z",
  startedAt: null,
  finishedAt: null,
};

const secondQueued = {
  ...firstQueued,
  id: "queue-3",
  workflowId: "workflow-3",
  projectId: "project-3",
  taskId: "task-3",
  createdAt: "2026-12-11T10:46:53.534Z",
  updatedAt: "2026-12-11T10:46:53.534Z",
};

const failed = {
  ...completed,
  id: "queue-4",
  status: "failed",
  resultStatus: "failed",
  error: "A successful Architect Agent run is required.",
};

test("parseTaskQueueQueuedItemsView reports that no queued item is recorded", () => {
  const view = parseTaskQueueQueuedItemsView([completed, failed]);
  assert.equal(view.hasQueued, false);
  assert.equal(formatTaskQueueQueuedItemsFlag(view.hasQueued), "No");
  assert.equal(view.reason, "No queued workflow queue item is recorded");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueQueuedItemsLabel(view.firstQueueItemId), "None");
  assert.equal(formatTaskQueueQueuedItemsLabel(view.lastQueueItemId), "None");
  assert.equal(formatTaskQueueQueuedItems(view.items), "None");
  assert.equal(formatTaskQueueQueuedItemsFlag(null), "None");
});

test("parseTaskQueueQueuedItemsView lists queued items in submission order", () => {
  const view = parseTaskQueueQueuedItemsView([completed, firstQueued, failed, secondQueued]);
  assert.equal(view.hasQueued, true);
  assert.equal(formatTaskQueueQueuedItemsFlag(view.hasQueued), "Yes");
  assert.equal(view.reason, "Queued workflow queue items are recorded");
  assert.equal(view.itemCount, 4);
  assert.equal(view.queuedCount, 2);
  assert.equal(view.firstQueueItemId, "queue-2");
  assert.equal(view.lastQueueItemId, "queue-3");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-2", "queue-3"]);
  assert.equal(formatTaskQueueQueuedItems(view.items), "1. Queued queue-2\n2. Queued queue-3");
  assert.equal(formatTaskQueueQueuedItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueQueuedItemsStatus("completed"), "Completed");
  assert.equal(formatTaskQueueQueuedItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueQueuedItemsStatus(null), "None");
  assert.equal(view.items[1].projectId, "project-3");
  assert.equal(view.items[0].workflowId, "workflow-2");
});

test("parseTaskQueueQueuedItemsView keeps later queued items after the first is processed", () => {
  const view = parseTaskQueueQueuedItemsView([
    { ...firstQueued, status: "completed", resultStatus: "waiting_for_approval" },
    secondQueued,
  ]);
  assert.equal(view.hasQueued, true);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.firstQueueItemId, "queue-3");
  assert.equal(view.lastQueueItemId, "queue-3");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-3"]);
});

test("parseTaskQueueQueuedItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueQueuedItemsView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueQueuedItemsView([{ id: "queue-1" }]), /invalid/);
});
