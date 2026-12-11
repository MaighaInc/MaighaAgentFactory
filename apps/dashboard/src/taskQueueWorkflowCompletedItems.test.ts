import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowCompletedItems,
  formatTaskQueueWorkflowCompletedItemsFlag,
  formatTaskQueueWorkflowCompletedItemsLabel,
  formatTaskQueueWorkflowCompletedItemsResult,
  formatTaskQueueWorkflowCompletedItemsStatus,
  parseTaskQueueWorkflowCompletedItemsView,
} from "./taskQueueWorkflowCompletedItems";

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

const earlier = {
  ...queued,
  id: "queue-done-old",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
};

const later = {
  ...queued,
  id: "queue-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:02:00.000Z",
  finishedAt: "2026-12-11T09:02:08.000Z",
};

const other = {
  ...later,
  id: "queue-other",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
};

test("parseTaskQueueWorkflowCompletedItemsView reports that no completed item is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowCompletedItemsView([queued, other], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasCompleted, false);
  assert.equal(formatTaskQueueWorkflowCompletedItemsFlag(view.hasCompleted), "No");
  assert.equal(view.reason, "No completed workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 1);
  assert.equal(view.completedCount, 0);
  assert.equal(formatTaskQueueWorkflowCompletedItemsLabel(view.firstQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowCompletedItems(view.items), "None");
  assert.equal(formatTaskQueueWorkflowCompletedItemsFlag(null), "None");
});

test("parseTaskQueueWorkflowCompletedItemsView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowCompletedItemsView([later], "project-1", "task-1", null);
  assert.equal(view.hasCompleted, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.items.length, 0);
});

test("parseTaskQueueWorkflowCompletedItemsView lists completed items for the selected workflow in submission order", () => {
  const view = parseTaskQueueWorkflowCompletedItemsView(
    [earlier, other, later, queued],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.hasCompleted, true);
  assert.equal(formatTaskQueueWorkflowCompletedItemsFlag(view.hasCompleted), "Yes");
  assert.equal(view.reason, "Completed workflow queue items are recorded for this workflow");
  assert.equal(view.itemCount, 3);
  assert.equal(view.completedCount, 2);
  assert.equal(view.firstQueueItem, "queue-done-old");
  assert.equal(view.lastQueueItem, "queue-done");
  assert.equal(
    formatTaskQueueWorkflowCompletedItems(view.items),
    "1. Completed Waiting for approval queue-done-old\n2. Completed Waiting for approval queue-done",
  );
  assert.equal(formatTaskQueueWorkflowCompletedItemsStatus("queued"), "Queued");
  assert.equal(formatTaskQueueWorkflowCompletedItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowCompletedItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowCompletedItemsResult("completed"), "Completed");
  assert.equal(formatTaskQueueWorkflowCompletedItemsResult("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowCompletedItemsResult(null), "None");
});

test("parseTaskQueueWorkflowCompletedItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowCompletedItemsView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowCompletedItemsView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
