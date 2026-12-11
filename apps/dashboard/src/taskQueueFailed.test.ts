import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueFailedFlag,
  formatTaskQueueFailedLabel,
  formatTaskQueueFailedResult,
  formatTaskQueueFailedStatus,
  parseTaskQueueFailedView,
} from "./taskQueueFailed";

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

const completed = {
  ...queued,
  id: "queue-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
  updatedAt: "2026-12-11T09:01:08.000Z",
};

const failed = {
  ...queued,
  id: "queue-failed",
  status: "failed",
  resultStatus: "failed",
  error: "Architecture failed.",
  startedAt: "2026-12-11T09:03:00.000Z",
  finishedAt: "2026-12-11T09:03:04.000Z",
  updatedAt: "2026-12-11T09:03:04.000Z",
};

const laterFailed = {
  ...queued,
  id: "queue-failed-2",
  workflowId: "workflow-2",
  taskId: "task-2",
  status: "failed",
  resultStatus: null,
  error: "Workflow execution failed.",
  startedAt: "2026-12-11T09:04:00.000Z",
  finishedAt: "2026-12-11T09:04:04.000Z",
  updatedAt: "2026-12-11T09:04:04.000Z",
};

test("parseTaskQueueFailedView reports that no queue item has failed", () => {
  const view = parseTaskQueueFailedView([queued, completed]);
  assert.equal(view.failed, false);
  assert.equal(formatTaskQueueFailedFlag(view.failed), "No");
  assert.equal(view.reason, "No workflow queue item has failed");
  assert.equal(view.failedCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(formatTaskQueueFailedLabel(view.failedQueueItemId), "None");
  assert.equal(formatTaskQueueFailedStatus(view.failedStatus), "None");
  assert.equal(formatTaskQueueFailedResult(view.failedResult), "None");
  assert.equal(formatTaskQueueFailedLabel(view.failedError), "None");
  assert.equal(formatTaskQueueFailedFlag(null), "None");
});

test("parseTaskQueueFailedView reports failed queue items and the latest error", () => {
  const view = parseTaskQueueFailedView([failed, laterFailed, queued, completed]);
  assert.equal(view.failed, true);
  assert.equal(formatTaskQueueFailedFlag(view.failed), "Yes");
  assert.equal(view.reason, "Workflow queue items have failed");
  assert.equal(view.failedCount, 2);
  assert.equal(view.completedCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.failedQueueItemId, "queue-failed-2");
  assert.equal(view.failedWorkflowId, "workflow-2");
  assert.equal(view.failedTaskId, "task-2");
  assert.equal(formatTaskQueueFailedStatus(view.failedStatus), "Failed");
  assert.equal(formatTaskQueueFailedResult(view.failedResult), "None");
  assert.equal(view.failedError, "Workflow execution failed.");
  assert.equal(formatTaskQueueFailedResult("failed"), "Failed");
  assert.equal(formatTaskQueueFailedResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueFailedResult("completed"), "Completed");
  assert.equal(formatTaskQueueFailedStatus("running"), "Running");
  assert.equal(formatTaskQueueFailedStatus("queued"), "Queued");
  assert.equal(formatTaskQueueFailedStatus("completed"), "Completed");
});

test("parseTaskQueueFailedView ignores queued, running, and completed items when deciding whether a queue item has failed", () => {
  const view = parseTaskQueueFailedView([
    queued,
    { ...queued, id: "queue-running", status: "running" },
    completed,
  ]);
  assert.equal(view.failed, false);
  assert.equal(view.failedCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.failedQueueItemId, null);
});

test("parseTaskQueueFailedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueFailedView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueFailedView([{ id: "queue-1" }]), /invalid/);
});
