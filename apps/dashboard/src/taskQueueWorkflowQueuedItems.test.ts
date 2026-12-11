import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowQueuedItems,
  formatTaskQueueWorkflowQueuedItemsFlag,
  formatTaskQueueWorkflowQueuedItemsLabel,
  formatTaskQueueWorkflowQueuedItemsStatus,
  parseTaskQueueWorkflowQueuedItemsView,
} from "./taskQueueWorkflowQueuedItems";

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

const laterQueued = {
  ...queued,
  id: "queue-3",
  createdAt: "2026-12-11T09:02:00.000Z",
  updatedAt: "2026-12-11T09:02:00.000Z",
};

const otherQueued = {
  ...queued,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
};

const completed = {
  ...queued,
  id: "queue-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
};

test("parseTaskQueueWorkflowQueuedItemsView reports that no queued item is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowQueuedItemsView([completed, otherQueued], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasQueued, false);
  assert.equal(formatTaskQueueWorkflowQueuedItemsFlag(view.hasQueued), "No");
  assert.equal(view.reason, "No queued workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 1);
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueWorkflowQueuedItemsLabel(view.firstQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowQueuedItems(view.items), "None");
  assert.equal(formatTaskQueueWorkflowQueuedItemsFlag(null), "None");
});

test("parseTaskQueueWorkflowQueuedItemsView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowQueuedItemsView([queued], "project-1", "task-1", null);
  assert.equal(view.hasQueued, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.items.length, 0);
});

test("parseTaskQueueWorkflowQueuedItemsView lists queued items for the selected workflow in submission order", () => {
  const view = parseTaskQueueWorkflowQueuedItemsView(
    [completed, otherQueued, queued, laterQueued],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.hasQueued, true);
  assert.equal(formatTaskQueueWorkflowQueuedItemsFlag(view.hasQueued), "Yes");
  assert.equal(view.reason, "Queued workflow queue items are recorded for this workflow");
  assert.equal(view.itemCount, 3);
  assert.equal(view.queuedCount, 2);
  assert.equal(view.firstQueueItem, "queue-1");
  assert.equal(view.lastQueueItem, "queue-3");
  assert.equal(formatTaskQueueWorkflowQueuedItems(view.items), "1. Queued queue-1\n2. Queued queue-3");
  assert.equal(formatTaskQueueWorkflowQueuedItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowQueuedItemsStatus("completed"), "Completed");
  assert.equal(formatTaskQueueWorkflowQueuedItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowQueuedItemsStatus(null), "None");
});

test("parseTaskQueueWorkflowQueuedItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowQueuedItemsView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowQueuedItemsView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
