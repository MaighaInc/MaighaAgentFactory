import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowLatestFlag,
  formatTaskQueueWorkflowLatestLabel,
  formatTaskQueueWorkflowLatestResult,
  formatTaskQueueWorkflowLatestStatus,
  parseTaskQueueWorkflowLatestView,
} from "./taskQueueWorkflowLatest";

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
  updatedAt: "2026-12-11T11:21:49.059Z",
  startedAt: null,
  finishedAt: null,
};

const otherWorkflow = {
  ...first,
  id: "queue-2",
  workflowId: "workflow-2",
  taskId: "task-2",
  updatedAt: "2026-12-11T11:30:00.000Z",
};

test("parseTaskQueueWorkflowLatestView reports that no queue item is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowLatestView([otherWorkflow], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItem, false);
  assert.equal(formatTaskQueueWorkflowLatestFlag(view.hasItem), "No");
  assert.equal(view.reason, "No workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueWorkflowLatestLabel(view.latestQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowLatestFlag(null), "None");
  assert.equal(formatTaskQueueWorkflowLatestStatus(null), "None");
  assert.equal(formatTaskQueueWorkflowLatestResult(null), "None");
});

test("parseTaskQueueWorkflowLatestView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowLatestView([first], "project-1", "task-1", null);
  assert.equal(view.hasItem, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.latestQueueItem, null);
});

test("parseTaskQueueWorkflowLatestView shows the latest queue item for the selected workflow", () => {
  const view = parseTaskQueueWorkflowLatestView([first, otherWorkflow, later], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasItem, true);
  assert.equal(formatTaskQueueWorkflowLatestFlag(view.hasItem), "Yes");
  assert.equal(view.reason, "A workflow queue item is recorded for this workflow");
  assert.equal(view.itemCount, 2);
  assert.equal(view.latestQueueItem, "queue-3");
  assert.equal(formatTaskQueueWorkflowLatestStatus(view.latestStatus), "Queued");
  assert.equal(formatTaskQueueWorkflowLatestResult(view.latestResult), "None");
  assert.equal(view.latestWorkflow, "workflow-1");
  assert.equal(formatTaskQueueWorkflowLatestStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowLatestStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowLatestResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueWorkflowLatestResult("failed"), "Failed");
});

test("parseTaskQueueWorkflowLatestView updates the latest item after it completes", () => {
  const view = parseTaskQueueWorkflowLatestView(
    [{ ...later, status: "completed", resultStatus: "waiting_for_approval", updatedAt: "2026-12-11T11:22:00.211Z" }],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.latestQueueItem, "queue-3");
  assert.equal(formatTaskQueueWorkflowLatestStatus(view.latestStatus), "Completed");
  assert.equal(formatTaskQueueWorkflowLatestResult(view.latestResult), "Waiting for approval");
});

test("parseTaskQueueWorkflowLatestView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowLatestView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowLatestView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
