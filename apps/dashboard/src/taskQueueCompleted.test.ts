import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueCompletedFlag,
  formatTaskQueueCompletedLabel,
  formatTaskQueueCompletedResult,
  formatTaskQueueCompletedStatus,
  parseTaskQueueCompletedView,
} from "./taskQueueCompleted";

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

const laterCompleted = {
  ...queued,
  id: "queue-done-2",
  workflowId: "workflow-2",
  taskId: "task-2",
  status: "completed",
  resultStatus: "completed",
  startedAt: "2026-12-11T09:02:00.000Z",
  finishedAt: "2026-12-11T09:02:08.000Z",
  updatedAt: "2026-12-11T09:02:08.000Z",
};

const failed = {
  ...queued,
  id: "queue-failed",
  status: "failed",
  resultStatus: "failed",
  error: "Architecture failed.",
  startedAt: "2026-12-11T09:03:00.000Z",
  finishedAt: "2026-12-11T09:03:04.000Z",
};

test("parseTaskQueueCompletedView reports that no queue item has completed", () => {
  const view = parseTaskQueueCompletedView([queued, failed]);
  assert.equal(view.completed, false);
  assert.equal(formatTaskQueueCompletedFlag(view.completed), "No");
  assert.equal(view.reason, "No workflow queue item has completed");
  assert.equal(view.completedCount, 0);
  assert.equal(view.failedCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(formatTaskQueueCompletedLabel(view.completedQueueItemId), "None");
  assert.equal(formatTaskQueueCompletedStatus(view.completedStatus), "None");
  assert.equal(formatTaskQueueCompletedResult(view.completedResult), "None");
  assert.equal(formatTaskQueueCompletedFlag(null), "None");
});

test("parseTaskQueueCompletedView reports completed queue items and the latest result", () => {
  const view = parseTaskQueueCompletedView([completed, laterCompleted, queued, failed]);
  assert.equal(view.completed, true);
  assert.equal(formatTaskQueueCompletedFlag(view.completed), "Yes");
  assert.equal(view.reason, "Workflow queue items have completed");
  assert.equal(view.completedCount, 2);
  assert.equal(view.failedCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.completedQueueItemId, "queue-done-2");
  assert.equal(view.completedWorkflowId, "workflow-2");
  assert.equal(view.completedTaskId, "task-2");
  assert.equal(formatTaskQueueCompletedStatus(view.completedStatus), "Completed");
  assert.equal(formatTaskQueueCompletedResult(view.completedResult), "Completed");
  assert.equal(formatTaskQueueCompletedResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueCompletedResult("failed"), "Failed");
  assert.equal(formatTaskQueueCompletedStatus("running"), "Running");
  assert.equal(formatTaskQueueCompletedStatus("queued"), "Queued");
  assert.equal(formatTaskQueueCompletedStatus("failed"), "Failed");
});

test("parseTaskQueueCompletedView ignores queued, running, and failed items when deciding whether a queue item has completed", () => {
  const view = parseTaskQueueCompletedView([
    queued,
    { ...queued, id: "queue-running", status: "running" },
    failed,
  ]);
  assert.equal(view.completed, false);
  assert.equal(view.completedCount, 0);
  assert.equal(view.failedCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.completedQueueItemId, null);
});

test("parseTaskQueueCompletedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueCompletedView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueCompletedView([{ id: "queue-1" }]), /invalid/);
});
