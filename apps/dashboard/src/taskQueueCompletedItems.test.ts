import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueCompletedItems,
  formatTaskQueueCompletedItemsFlag,
  formatTaskQueueCompletedItemsLabel,
  formatTaskQueueCompletedItemsResult,
  formatTaskQueueCompletedItemsStatus,
  parseTaskQueueCompletedItemsView,
} from "./taskQueueCompletedItems";

const first = {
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
  ...first,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T10:52:40.956Z",
  updatedAt: "2026-12-11T10:52:40.956Z",
  startedAt: null,
  finishedAt: null,
};

const failed = {
  ...first,
  id: "queue-3",
  status: "failed",
  resultStatus: "failed",
  error: "A successful Architect Agent run is required.",
};

const second = {
  ...first,
  id: "queue-4",
  workflowId: "workflow-4",
  projectId: "project-4",
  taskId: "task-4",
  resultStatus: "completed",
};

test("parseTaskQueueCompletedItemsView reports that no completed item is recorded", () => {
  const view = parseTaskQueueCompletedItemsView([queued, failed]);
  assert.equal(view.hasCompleted, false);
  assert.equal(formatTaskQueueCompletedItemsFlag(view.hasCompleted), "No");
  assert.equal(view.reason, "No completed workflow queue item is recorded");
  assert.equal(view.itemCount, 2);
  assert.equal(view.completedCount, 0);
  assert.equal(formatTaskQueueCompletedItemsLabel(view.firstQueueItemId), "None");
  assert.equal(formatTaskQueueCompletedItemsLabel(view.lastQueueItemId), "None");
  assert.equal(formatTaskQueueCompletedItems(view.items), "None");
  assert.equal(formatTaskQueueCompletedItemsFlag(null), "None");
});

test("parseTaskQueueCompletedItemsView lists completed items in submission order", () => {
  const view = parseTaskQueueCompletedItemsView([first, queued, failed, second]);
  assert.equal(view.hasCompleted, true);
  assert.equal(formatTaskQueueCompletedItemsFlag(view.hasCompleted), "Yes");
  assert.equal(view.reason, "Completed workflow queue items are recorded");
  assert.equal(view.itemCount, 4);
  assert.equal(view.completedCount, 2);
  assert.equal(view.firstQueueItemId, "queue-1");
  assert.equal(view.lastQueueItemId, "queue-4");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-1", "queue-4"]);
  assert.equal(
    formatTaskQueueCompletedItems(view.items),
    "1. Completed Waiting for approval queue-1\n2. Completed Completed queue-4",
  );
  assert.equal(formatTaskQueueCompletedItemsStatus("queued"), "Queued");
  assert.equal(formatTaskQueueCompletedItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueCompletedItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueCompletedItemsStatus(null), "None");
  assert.equal(formatTaskQueueCompletedItemsResult("failed"), "Failed");
  assert.equal(formatTaskQueueCompletedItemsResult(null), "None");
  assert.equal(view.items[1].projectId, "project-4");
});

test("parseTaskQueueCompletedItemsView adds a newly completed item at the end", () => {
  const view = parseTaskQueueCompletedItemsView([
    first,
    { ...queued, status: "completed", resultStatus: "waiting_for_approval" },
  ]);
  assert.equal(view.completedCount, 2);
  assert.equal(view.lastQueueItemId, "queue-2");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-1", "queue-2"]);
});

test("parseTaskQueueCompletedItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueCompletedItemsView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueCompletedItemsView([{ id: "queue-1" }]), /invalid/);
});
