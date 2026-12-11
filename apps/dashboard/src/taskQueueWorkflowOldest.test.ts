import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowOldestFlag,
  formatTaskQueueWorkflowOldestLabel,
  formatTaskQueueWorkflowOldestResult,
  formatTaskQueueWorkflowOldestStatus,
  parseTaskQueueWorkflowOldestView,
} from "./taskQueueWorkflowOldest";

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

const later = {
  ...first,
  id: "queue-3",
  status: "queued",
  resultStatus: null,
  createdAt: "2026-12-11T11:21:49.059Z",
  updatedAt: "2026-12-11T11:21:49.059Z",
  startedAt: null,
  finishedAt: null,
};

const otherWorkflow = {
  ...first,
  id: "queue-2",
  workflowId: "workflow-2",
  taskId: "task-2",
  createdAt: "2026-12-11T10:00:00.000Z",
};

test("parseTaskQueueWorkflowOldestView reports that no queue item is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowOldestView([otherWorkflow], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItem, false);
  assert.equal(formatTaskQueueWorkflowOldestFlag(view.hasItem), "No");
  assert.equal(view.reason, "No workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueWorkflowOldestLabel(view.oldestQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowOldestFlag(null), "None");
  assert.equal(formatTaskQueueWorkflowOldestStatus(null), "None");
  assert.equal(formatTaskQueueWorkflowOldestResult(null), "None");
});

test("parseTaskQueueWorkflowOldestView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowOldestView([first], "project-1", "task-1", null);
  assert.equal(view.hasItem, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.oldestQueueItem, null);
});

test("parseTaskQueueWorkflowOldestView shows the oldest queue item for the selected workflow", () => {
  const view = parseTaskQueueWorkflowOldestView([later, otherWorkflow, first], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItem, true);
  assert.equal(formatTaskQueueWorkflowOldestFlag(view.hasItem), "Yes");
  assert.equal(view.reason, "A workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 2);
  assert.equal(view.oldestQueueItem, "queue-1");
  assert.equal(formatTaskQueueWorkflowOldestStatus(view.oldestStatus), "Completed");
  assert.equal(formatTaskQueueWorkflowOldestResult(view.oldestResult), "Waiting for approval");
  assert.equal(view.oldestWorkflow, "workflow-1");
  assert.equal(formatTaskQueueWorkflowOldestStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowOldestStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowOldestStatus("queued"), "Queued");
  assert.equal(formatTaskQueueWorkflowOldestResult("failed"), "Failed");
});

test("parseTaskQueueWorkflowOldestView updates the oldest item after it completes", () => {
  const view = parseTaskQueueWorkflowOldestView(
    [{ ...later, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.oldestQueueItem, "queue-3");
  assert.equal(formatTaskQueueWorkflowOldestStatus(view.oldestStatus), "Completed");
  assert.equal(formatTaskQueueWorkflowOldestResult(view.oldestResult), "Waiting for approval");
});

test("parseTaskQueueWorkflowOldestView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowOldestView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowOldestView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
