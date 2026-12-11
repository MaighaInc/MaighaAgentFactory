import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowFailedErrorFlag,
  formatTaskQueueWorkflowFailedErrorLabel,
  formatTaskQueueWorkflowFailedErrorResult,
  formatTaskQueueWorkflowFailedErrorStatus,
  parseTaskQueueWorkflowFailedErrorView,
} from "./taskQueueWorkflowFailedError";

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

const earlierFailed = {
  ...queued,
  id: "queue-failed-old",
  status: "failed",
  resultStatus: "failed",
  error: "Earlier failure.",
  startedAt: "2026-12-11T09:02:00.000Z",
  finishedAt: "2026-12-11T09:02:04.000Z",
  updatedAt: "2026-12-11T09:02:04.000Z",
};

const laterFailed = {
  ...queued,
  id: "queue-failed",
  status: "failed",
  resultStatus: "failed",
  error: "A successful Architect Agent run is required.",
  startedAt: "2026-12-11T09:03:00.000Z",
  finishedAt: "2026-12-11T09:03:04.000Z",
  updatedAt: "2026-12-11T09:03:04.000Z",
};

const otherFailed = {
  ...laterFailed,
  id: "queue-other",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  error: "Other workflow failure.",
  finishedAt: "2026-12-11T09:04:00.000Z",
  updatedAt: "2026-12-11T09:04:00.000Z",
};

test("parseTaskQueueWorkflowFailedErrorView reports that no failed queue error is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowFailedErrorView([queued, otherFailed], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasError, false);
  assert.equal(formatTaskQueueWorkflowFailedErrorFlag(view.hasError), "No");
  assert.equal(view.reason, "No failed workflow queue error is recorded for this workflow");
  assert.equal(view.failedCount, 0);
  assert.equal(formatTaskQueueWorkflowFailedErrorLabel(view.failedError), "None");
  assert.equal(formatTaskQueueWorkflowFailedErrorLabel(view.failedQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowFailedErrorStatus(view.failedStatus), "None");
  assert.equal(formatTaskQueueWorkflowFailedErrorResult(view.failedResult), "None");
  assert.equal(formatTaskQueueWorkflowFailedErrorFlag(null), "None");
});

test("parseTaskQueueWorkflowFailedErrorView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowFailedErrorView([laterFailed], "project-1", "task-1", null);
  assert.equal(view.hasError, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.failedQueueItem, null);
});

test("parseTaskQueueWorkflowFailedErrorView shows the latest failed error for the selected workflow", () => {
  const view = parseTaskQueueWorkflowFailedErrorView(
    [earlierFailed, laterFailed, otherFailed],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.hasError, true);
  assert.equal(formatTaskQueueWorkflowFailedErrorFlag(view.hasError), "Yes");
  assert.equal(view.reason, "A failed workflow queue error is recorded for this workflow");
  assert.equal(view.failedCount, 2);
  assert.equal(view.failedError, "A successful Architect Agent run is required.");
  assert.equal(view.failedQueueItem, "queue-failed");
  assert.equal(view.failedWorkflow, "workflow-1");
  assert.equal(view.failedTask, "task-1");
  assert.equal(view.failedProject, "project-1");
  assert.equal(formatTaskQueueWorkflowFailedErrorStatus(view.failedStatus), "Failed");
  assert.equal(formatTaskQueueWorkflowFailedErrorResult(view.failedResult), "Failed");
  assert.equal(formatTaskQueueWorkflowFailedErrorStatus("queued"), "Queued");
  assert.equal(formatTaskQueueWorkflowFailedErrorStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowFailedErrorStatus("completed"), "Completed");
  assert.equal(formatTaskQueueWorkflowFailedErrorResult("waiting_for_approval"), "Waiting for approval");
});

test("parseTaskQueueWorkflowFailedErrorView ignores a failed item that has no error text", () => {
  const view = parseTaskQueueWorkflowFailedErrorView([{ ...laterFailed, error: null }], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasError, false);
  assert.equal(view.reason, "No failed workflow queue error is recorded for this workflow");
  assert.equal(view.failedCount, 1);
  assert.equal(view.failedError, null);
  assert.equal(view.failedQueueItem, "queue-failed");
});

test("parseTaskQueueWorkflowFailedErrorView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowFailedErrorView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowFailedErrorView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
