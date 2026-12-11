import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowEmptyFlag,
  formatTaskQueueWorkflowEmptyLabel,
  parseTaskQueueWorkflowEmptyView,
} from "./taskQueueWorkflowEmpty";

const completed = {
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

const queued = {
  ...completed,
  id: "queue-3",
  status: "queued",
  resultStatus: null,
  startedAt: null,
  finishedAt: null,
};

const otherWorkflow = {
  ...queued,
  id: "queue-2",
  workflowId: "workflow-2",
  taskId: "task-2",
};

test("parseTaskQueueWorkflowEmptyView reports that the selected workflow queue is empty", () => {
  const view = parseTaskQueueWorkflowEmptyView([otherWorkflow, completed], "project-1", "task-1", "workflow-1");
  assert.equal(view.empty, true);
  assert.equal(formatTaskQueueWorkflowEmptyFlag(view.empty), "Yes");
  assert.equal(view.reason, "The selected workflow queue is empty");
  assert.equal(view.itemCount, 1);
  assert.equal(view.completedCount, 1);
  assert.equal(formatTaskQueueWorkflowEmptyFlag(null), "None");
  assert.equal(formatTaskQueueWorkflowEmptyLabel(null), "None");
});

test("parseTaskQueueWorkflowEmptyView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowEmptyView([queued], "project-1", "task-1", null);
  assert.equal(view.empty, true);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
});

test("parseTaskQueueWorkflowEmptyView reports that the selected workflow queue is not empty", () => {
  const view = parseTaskQueueWorkflowEmptyView([completed, otherWorkflow, queued], "project-1", "task-1", "workflow-1");
  assert.equal(view.empty, false);
  assert.equal(formatTaskQueueWorkflowEmptyFlag(view.empty), "No");
  assert.equal(view.reason, "The selected workflow queue is not empty");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 1);
});

test("parseTaskQueueWorkflowEmptyView reports empty after the queued item completes", () => {
  const view = parseTaskQueueWorkflowEmptyView(
    [{ ...queued, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.empty, true);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.completedCount, 1);
});

test("parseTaskQueueWorkflowEmptyView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowEmptyView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowEmptyView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
