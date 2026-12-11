import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueFailedErrorFlag,
  formatTaskQueueFailedErrorLabel,
  formatTaskQueueFailedErrorResult,
  formatTaskQueueFailedErrorStatus,
  parseTaskQueueFailedErrorView,
} from "./taskQueueFailedError";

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
  workflowId: "workflow-failed-old",
  projectId: "project-failed-old",
  taskId: "task-failed-old",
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
  workflowId: "workflow-failed",
  projectId: "project-failed",
  taskId: "task-failed",
  status: "failed",
  resultStatus: "failed",
  error: "A successful Architect Agent run is required.",
  startedAt: "2026-12-11T09:03:00.000Z",
  finishedAt: "2026-12-11T09:03:04.000Z",
  updatedAt: "2026-12-11T09:03:04.000Z",
};

test("parseTaskQueueFailedErrorView reports that no failed queue error is recorded", () => {
  const view = parseTaskQueueFailedErrorView([]);
  assert.equal(view.hasError, false);
  assert.equal(formatTaskQueueFailedErrorFlag(view.hasError), "No");
  assert.equal(view.reason, "No failed workflow queue error is recorded");
  assert.equal(view.failedCount, 0);
  assert.equal(formatTaskQueueFailedErrorLabel(view.failedError), "None");
  assert.equal(formatTaskQueueFailedErrorLabel(view.failedQueueItemId), "None");
  assert.equal(formatTaskQueueFailedErrorStatus(view.failedStatus), "None");
  assert.equal(formatTaskQueueFailedErrorResult(view.failedResult), "None");
  assert.equal(formatTaskQueueFailedErrorFlag(null), "None");
});

test("parseTaskQueueFailedErrorView reports the latest failed queue error", () => {
  const view = parseTaskQueueFailedErrorView([queued, earlierFailed, laterFailed]);
  assert.equal(view.hasError, true);
  assert.equal(formatTaskQueueFailedErrorFlag(view.hasError), "Yes");
  assert.equal(view.reason, "A failed workflow queue error is recorded");
  assert.equal(view.failedCount, 2);
  assert.equal(view.failedError, "A successful Architect Agent run is required.");
  assert.equal(view.failedQueueItemId, "queue-failed");
  assert.equal(view.failedWorkflowId, "workflow-failed");
  assert.equal(view.failedTaskId, "task-failed");
  assert.equal(view.failedProjectId, "project-failed");
  assert.equal(formatTaskQueueFailedErrorStatus(view.failedStatus), "Failed");
  assert.equal(formatTaskQueueFailedErrorResult(view.failedResult), "Failed");
  assert.equal(formatTaskQueueFailedErrorStatus("queued"), "Queued");
  assert.equal(formatTaskQueueFailedErrorStatus("running"), "Running");
  assert.equal(formatTaskQueueFailedErrorStatus("completed"), "Completed");
  assert.equal(formatTaskQueueFailedErrorResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueFailedErrorResult("completed"), "Completed");
});

test("parseTaskQueueFailedErrorView ignores a failed item that has no error text", () => {
  const view = parseTaskQueueFailedErrorView([{ ...laterFailed, error: null }]);
  assert.equal(view.hasError, false);
  assert.equal(view.reason, "No failed workflow queue error is recorded");
  assert.equal(view.failedCount, 1);
  assert.equal(view.failedError, null);
  assert.equal(view.failedQueueItemId, "queue-failed");
});

test("parseTaskQueueFailedErrorView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueFailedErrorView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueFailedErrorView([{ id: "queue-1" }]), /invalid/);
});
