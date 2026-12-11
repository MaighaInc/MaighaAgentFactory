import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowItems,
  formatTaskQueueWorkflowItemsFlag,
  formatTaskQueueWorkflowItemsLabel,
  formatTaskQueueWorkflowItemsStatus,
  parseTaskQueueWorkflowItemsView,
} from "./taskQueueWorkflowItems";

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

const otherWorkflow = {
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

test("parseTaskQueueWorkflowItemsView reports that no queue item is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowItemsView([otherWorkflow], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItems, false);
  assert.equal(formatTaskQueueWorkflowItemsFlag(view.hasItems), "No");
  assert.equal(view.reason, "No workflow queue item is recorded for this workflow");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueWorkflowItems(view.items), "None");
  assert.equal(formatTaskQueueWorkflowItemsFlag(null), "None");
  assert.equal(formatTaskQueueWorkflowItemsLabel(null), "None");
});

test("parseTaskQueueWorkflowItemsView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowItemsView([first], "project-1", "task-1", null);
  assert.equal(view.hasItems, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(formatTaskQueueWorkflowItemsLabel(view.workflowId), "None");
  assert.equal(view.itemCount, 0);
});

test("parseTaskQueueWorkflowItemsView lists queue items for the selected workflow", () => {
  const view = parseTaskQueueWorkflowItemsView([first, otherWorkflow, queued], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItems, true);
  assert.equal(formatTaskQueueWorkflowItemsFlag(view.hasItems), "Yes");
  assert.equal(view.reason, "Workflow queue items are recorded for this workflow");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.failedCount, 0);
  assert.deepEqual(view.items.map((item) => item.id), ["queue-1", "queue-3"]);
  assert.equal(formatTaskQueueWorkflowItems(view.items), "1. Completed queue-1\n2. Queued queue-3");
  assert.equal(formatTaskQueueWorkflowItemsStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowItemsStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowItemsStatus(null), "None");
});

test("parseTaskQueueWorkflowItemsView updates a queued workflow item after it completes", () => {
  const view = parseTaskQueueWorkflowItemsView(
    [{ ...queued, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.itemCount, 1);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(formatTaskQueueWorkflowItems(view.items), "1. Completed queue-3");
});

test("parseTaskQueueWorkflowItemsView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowItemsView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowItemsView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
