import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueOrderFlag,
  formatTaskQueueOrderItems,
  formatTaskQueueOrderLabel,
  formatTaskQueueOrderResult,
  formatTaskQueueOrderStatus,
  parseTaskQueueOrderView,
} from "./taskQueueOrder";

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

const second = {
  ...first,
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

const third = {
  ...first,
  id: "queue-3",
  workflowId: "workflow-3",
  projectId: "project-3",
  taskId: "task-3",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T10:31:46.021Z",
  updatedAt: "2026-12-11T10:31:46.021Z",
  startedAt: null,
  finishedAt: null,
};

test("parseTaskQueueOrderView reports that no queue item is recorded", () => {
  const view = parseTaskQueueOrderView([]);
  assert.equal(view.hasItems, false);
  assert.equal(formatTaskQueueOrderFlag(view.hasItems), "No");
  assert.equal(view.reason, "No workflow queue item is recorded");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueOrderLabel(view.firstQueueItemId), "None");
  assert.equal(formatTaskQueueOrderLabel(view.lastQueueItemId), "None");
  assert.equal(formatTaskQueueOrderItems(view.items), "None");
  assert.equal(formatTaskQueueOrderFlag(null), "None");
});

test("parseTaskQueueOrderView keeps queue items in submission order", () => {
  const view = parseTaskQueueOrderView([first, second, third]);
  assert.equal(view.hasItems, true);
  assert.equal(formatTaskQueueOrderFlag(view.hasItems), "Yes");
  assert.equal(view.reason, "Workflow queue items are listed in submission order");
  assert.equal(view.itemCount, 3);
  assert.equal(view.firstQueueItemId, "queue-1");
  assert.equal(view.lastQueueItemId, "queue-3");
  assert.deepEqual(view.items.map((item) => item.id), ["queue-1", "queue-2", "queue-3"]);
  assert.equal(
    formatTaskQueueOrderItems(view.items),
    "1. Completed queue-1\n2. Failed queue-2\n3. Queued queue-3",
  );
  assert.equal(formatTaskQueueOrderStatus("running"), "Running");
  assert.equal(formatTaskQueueOrderStatus(null), "None");
  assert.equal(formatTaskQueueOrderResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueOrderResult("completed"), "Completed");
  assert.equal(formatTaskQueueOrderResult("failed"), "Failed");
  assert.equal(formatTaskQueueOrderResult(null), "None");
  assert.equal(view.items[1].error, "A successful Architect Agent run is required.");
  assert.equal(view.items[2].projectId, "project-3");
});

test("parseTaskQueueOrderView does not reorder items by status", () => {
  const view = parseTaskQueueOrderView([third, first]);
  assert.deepEqual(view.items.map((item) => item.id), ["queue-3", "queue-1"]);
  assert.equal(view.firstQueueItemId, "queue-3");
  assert.equal(view.lastQueueItemId, "queue-1");
});

test("parseTaskQueueOrderView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueOrderView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueOrderView([{ id: "queue-1" }]), /invalid/);
});
