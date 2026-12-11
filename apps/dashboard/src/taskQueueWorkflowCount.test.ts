import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowCountFlag,
  formatTaskQueueWorkflowCountLabel,
  parseTaskQueueWorkflowCountView,
} from "./taskQueueWorkflowCount";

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

const queued = {
  ...first,
  id: "queue-3",
  status: "queued",
  resultStatus: null,
  startedAt: null,
  finishedAt: null,
};

const otherWorkflow = {
  ...first,
  id: "queue-2",
  workflowId: "workflow-2",
  taskId: "task-2",
};

test("parseTaskQueueWorkflowCountView reports that no queue item is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowCountView([otherWorkflow], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItems, false);
  assert.equal(formatTaskQueueWorkflowCountFlag(view.hasItems), "No");
  assert.equal(view.reason, "No workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueWorkflowCountFlag(null), "None");
  assert.equal(formatTaskQueueWorkflowCountLabel(null), "None");
});

test("parseTaskQueueWorkflowCountView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowCountView([first], "project-1", "task-1", null);
  assert.equal(view.hasItems, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.itemCount, 0);
});

test("parseTaskQueueWorkflowCountView counts queue items for the selected workflow", () => {
  const view = parseTaskQueueWorkflowCountView([first, otherWorkflow, queued], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItems, true);
  assert.equal(formatTaskQueueWorkflowCountFlag(view.hasItems), "Yes");
  assert.equal(view.reason, "Workflow queue items are recorded for this workflow");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.failedCount, 0);
});

test("parseTaskQueueWorkflowCountView updates counts after a queued item completes", () => {
  const view = parseTaskQueueWorkflowCountView(
    [{ ...queued, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.itemCount, 1);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.completedCount, 1);
});

test("parseTaskQueueWorkflowCountView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowCountView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowCountView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
