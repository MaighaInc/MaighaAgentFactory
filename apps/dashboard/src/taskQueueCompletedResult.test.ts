import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueCompletedResultFlag,
  formatTaskQueueCompletedResultLabel,
  formatTaskQueueCompletedResultStatus,
  formatTaskQueueCompletedResultValue,
  parseTaskQueueCompletedResultView,
} from "./taskQueueCompletedResult";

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

const earlier = {
  ...queued,
  id: "queue-done-old",
  workflowId: "workflow-done-old",
  projectId: "project-done-old",
  taskId: "task-done-old",
  status: "completed",
  resultStatus: "completed",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
  updatedAt: "2026-12-11T09:01:08.000Z",
};

const later = {
  ...queued,
  id: "queue-done",
  workflowId: "workflow-done",
  projectId: "project-done",
  taskId: "task-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:02:00.000Z",
  finishedAt: "2026-12-11T09:02:08.000Z",
  updatedAt: "2026-12-11T09:02:08.000Z",
};

test("parseTaskQueueCompletedResultView reports that no completed queue result is recorded", () => {
  const view = parseTaskQueueCompletedResultView([]);
  assert.equal(view.hasResult, false);
  assert.equal(formatTaskQueueCompletedResultFlag(view.hasResult), "No");
  assert.equal(view.reason, "No completed workflow queue result is recorded");
  assert.equal(view.completedCount, 0);
  assert.equal(formatTaskQueueCompletedResultLabel(view.completedResult), "None");
  assert.equal(formatTaskQueueCompletedResultLabel(view.completedQueueItemId), "None");
  assert.equal(formatTaskQueueCompletedResultStatus(view.completedStatus), "None");
  assert.equal(formatTaskQueueCompletedResultValue(view.completedResult), "None");
  assert.equal(formatTaskQueueCompletedResultFlag(null), "None");
});

test("parseTaskQueueCompletedResultView reports the latest completed queue result", () => {
  const view = parseTaskQueueCompletedResultView([queued, earlier, later]);
  assert.equal(view.hasResult, true);
  assert.equal(formatTaskQueueCompletedResultFlag(view.hasResult), "Yes");
  assert.equal(view.reason, "A completed workflow queue result is recorded");
  assert.equal(view.completedCount, 2);
  assert.equal(formatTaskQueueCompletedResultValue(view.completedResult), "Waiting for approval");
  assert.equal(view.completedQueueItemId, "queue-done");
  assert.equal(view.completedWorkflowId, "workflow-done");
  assert.equal(view.completedTaskId, "task-done");
  assert.equal(view.completedProjectId, "project-done");
  assert.equal(formatTaskQueueCompletedResultStatus(view.completedStatus), "Completed");
  assert.equal(formatTaskQueueCompletedResultLabel(view.completedError), "None");
  assert.equal(formatTaskQueueCompletedResultStatus("queued"), "Queued");
  assert.equal(formatTaskQueueCompletedResultStatus("running"), "Running");
  assert.equal(formatTaskQueueCompletedResultStatus("failed"), "Failed");
  assert.equal(formatTaskQueueCompletedResultValue("completed"), "Completed");
  assert.equal(formatTaskQueueCompletedResultValue("failed"), "Failed");
});

test("parseTaskQueueCompletedResultView ignores a completed item that has no result", () => {
  const view = parseTaskQueueCompletedResultView([{ ...later, resultStatus: null }]);
  assert.equal(view.hasResult, false);
  assert.equal(view.reason, "No completed workflow queue result is recorded");
  assert.equal(view.completedCount, 1);
  assert.equal(view.completedResult, null);
  assert.equal(view.completedQueueItemId, "queue-done");
});

test("parseTaskQueueCompletedResultView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueCompletedResultView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueCompletedResultView([{ id: "queue-1" }]), /invalid/);
});
