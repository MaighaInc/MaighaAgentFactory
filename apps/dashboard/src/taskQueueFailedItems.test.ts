import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueFailedItems,
  formatTaskQueueFailedItemsFlag,
  formatTaskQueueFailedItemsLabel,
  formatTaskQueueFailedItemsStatus,
  parseTaskQueueFailedItemsView,
} from "./taskQueueFailedItems";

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

const firstFailed = {
  ...completed,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  status: "failed",
  resultStatus: "failed",
  error: "A successful Architect Agent run is required.",
  createdAt: "2026-12-11T09:35:53.310Z",
  updatedAt: "2026-12-11T09:36:00.230Z",
};

const queued = {
  ...completed,
  id: "queue-3",
  workflowId: "workflow-3",
  projectId: "project-3",
  taskId: "task-3",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T10:57:08.261Z",
  updatedAt: "2026-12-11T10:57:08.261Z",
  startedAt: null,
  finishedAt: null,
};

const secondFailed = {
  ...firstFailed,
  id: "queue-4",
  workflowId: "workflow-4",
  projectId: "project-4",
  taskId: "task-4",
};

test("parseTaskQueueFailedItemsView reports that no failed item is recorded", () => {
  const view = parseTaskQueueFailedItemsView([completed, queued]);
  assert.equal(view.hasFailed, false);
  assert.equal(formatTaskQueueFailedItemsFlag(view.hasFailed), "No");
  assert.equal(view.reason, "No failed workflow queue item is recorded");
  assert.equal(view.itemCount, 2);
  assert.equal(view.failedCount, 0);
  assert.equal(formatTaskQueueFailedItemsLabel(view.firstQueueItemId), "None");
  assert.equal(formatTaskQueueFailedItemsLabel(view.lastQueueItemId), "None");
  assert.equal(formatTaskQueueFailedItems(view.items), "None");
  assert.equal(formatTaskQueueFailedItemsFlag(null), "None");
});

test("parseTaskQueueFailedItemsView lists failed items in submission order", () => {
  const view = parseTaskQueueFailedItemsView([completed, firstFailed, queued, secondFailed]);
  assert.equal(view.hasFailed, true);
  assert.equal(formatTaskQueueFailedItemsFlag(view.hasFailed), "Yes");
  assert.equal(view.reason, "Failed workflow queue items are recorded");
  assert.equal(view.itemCount, 4);
  assert.equal(view.failedCount, 2);
  assert.equal(view.firstQueueItemId, "queue-2");
  assert.equal(view.lastQueueItemId, "queue-4");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-2", "queue-4"]);
  assert.equal(
    formatTaskQueueFailedItems(view.items),
    "1. Failed A successful Architect Agent run is required. queue-2\n2. Failed A successful Architect Agent run is required. queue-4",
  );
  assert.equal(formatTaskQueueFailedItemsStatus("queued"), "Queued");
  assert.equal(formatTaskQueueFailedItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueFailedItemsStatus("completed"), "Completed");
  assert.equal(formatTaskQueueFailedItemsStatus(null), "None");
  assert.equal(view.items[1].projectId, "project-4");
  assert.equal(formatTaskQueueFailedItems([{ ...view.items[0], error: null }]), "1. Failed None queue-2");
});

test("parseTaskQueueFailedItemsView adds a newly failed item at the end", () => {
  const view = parseTaskQueueFailedItemsView([firstFailed, { ...queued, status: "failed", resultStatus: "failed", error: "A successful Architect Agent run is required." }]);
  assert.equal(view.failedCount, 2);
  assert.equal(view.lastQueueItemId, "queue-3");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-2", "queue-3"]);
});

test("parseTaskQueueFailedItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueFailedItemsView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueFailedItemsView([{ id: "queue-1" }]), /invalid/);
});
