import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueTaskItems,
  formatTaskQueueTaskItemsFlag,
  formatTaskQueueTaskItemsLabel,
  formatTaskQueueTaskItemsStatus,
  parseTaskQueueTaskItemsView,
} from "./taskQueueTaskItems";

const first = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "completed",
  resultStatus: "waiting_for_approval",
  error: null,
  createdAt: "2026-12-11T11:14:55.009Z",
  updatedAt: "2026-12-11T11:15:07.550Z",
  startedAt: "2026-12-11T11:15:02.000Z",
  finishedAt: "2026-12-11T11:15:07.550Z",
};

const otherTask = {
  ...first,
  id: "queue-2",
  workflowId: "workflow-2",
  taskId: "task-2",
};

const queued = {
  ...first,
  id: "queue-3",
  status: "queued",
  resultStatus: null,
  startedAt: null,
  finishedAt: null,
};

const otherProject = {
  ...first,
  id: "queue-4",
  projectId: "project-2",
  taskId: "task-1",
};

test("parseTaskQueueTaskItemsView reports that no queue item is recorded for the task", () => {
  const view = parseTaskQueueTaskItemsView([otherTask, otherProject], "project-1", "task-1");
  assert.equal(view.hasItems, false);
  assert.equal(formatTaskQueueTaskItemsFlag(view.hasItems), "No");
  assert.equal(view.reason, "No workflow queue item is recorded for this task");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueTaskItems(view.items), "None");
  assert.equal(formatTaskQueueTaskItemsFlag(null), "None");
  assert.equal(formatTaskQueueTaskItemsLabel(null), "None");
});

test("parseTaskQueueTaskItemsView lists queue items for the selected task", () => {
  const view = parseTaskQueueTaskItemsView([first, otherTask, queued, otherProject], "project-1", "task-1");
  assert.equal(view.hasItems, true);
  assert.equal(formatTaskQueueTaskItemsFlag(view.hasItems), "Yes");
  assert.equal(view.reason, "Workflow queue items are recorded for this task");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.failedCount, 0);
  assert.deepEqual(view.items.map((item) => item.id), ["queue-1", "queue-3"]);
  assert.equal(formatTaskQueueTaskItems(view.items), "1. Completed queue-1\n2. Queued queue-3");
  assert.equal(formatTaskQueueTaskItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueTaskItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueTaskItemsStatus(null), "None");
});

test("parseTaskQueueTaskItemsView updates a queued task item after it completes", () => {
  const view = parseTaskQueueTaskItemsView(
    [{ ...queued, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
    "task-1",
  );
  assert.equal(view.itemCount, 1);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(formatTaskQueueTaskItems(view.items), "1. Completed queue-3");
});

test("parseTaskQueueTaskItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueTaskItemsView({ items: [] }, "project-1", "task-1"), /invalid/);
  assert.throws(() => parseTaskQueueTaskItemsView([{ id: "queue-1" }], "project-1", "task-1"), /invalid/);
});
