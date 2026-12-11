import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueRunningItemFlag,
  formatTaskQueueRunningItemLabel,
  formatTaskQueueRunningItemResult,
  formatTaskQueueRunningItemStatus,
  parseTaskQueueRunningItemView,
} from "./taskQueueRunningItem";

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

const running = {
  ...queued,
  id: "queue-running",
  workflowId: "workflow-running",
  projectId: "project-running",
  taskId: "task-running",
  status: "running",
  startedAt: "2026-12-11T09:02:00.000Z",
  updatedAt: "2026-12-11T09:02:00.000Z",
};

test("parseTaskQueueRunningItemView reports that no queue item is running", () => {
  const view = parseTaskQueueRunningItemView([]);
  assert.equal(view.hasRunning, false);
  assert.equal(formatTaskQueueRunningItemFlag(view.hasRunning), "No");
  assert.equal(view.reason, "No workflow queue item is running");
  assert.equal(view.runningCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueRunningItemLabel(view.runningQueueItemId), "None");
  assert.equal(formatTaskQueueRunningItemStatus(view.runningStatus), "None");
  assert.equal(formatTaskQueueRunningItemResult(view.runningResult), "None");
  assert.equal(formatTaskQueueRunningItemLabel(view.runningError), "None");
  assert.equal(formatTaskQueueRunningItemFlag(null), "None");
});

test("parseTaskQueueRunningItemView reports the running queue item", () => {
  const view = parseTaskQueueRunningItemView([queued, running]);
  assert.equal(view.hasRunning, true);
  assert.equal(formatTaskQueueRunningItemFlag(view.hasRunning), "Yes");
  assert.equal(view.reason, "A workflow queue item is running");
  assert.equal(view.runningCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningQueueItemId, "queue-running");
  assert.equal(view.runningWorkflowId, "workflow-running");
  assert.equal(view.runningTaskId, "task-running");
  assert.equal(view.runningProjectId, "project-running");
  assert.equal(formatTaskQueueRunningItemStatus(view.runningStatus), "Running");
  assert.equal(formatTaskQueueRunningItemResult(view.runningResult), "None");
  assert.equal(formatTaskQueueRunningItemStatus("queued"), "Queued");
  assert.equal(formatTaskQueueRunningItemStatus("completed"), "Completed");
  assert.equal(formatTaskQueueRunningItemStatus("failed"), "Failed");
  assert.equal(formatTaskQueueRunningItemResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueRunningItemResult("completed"), "Completed");
  assert.equal(formatTaskQueueRunningItemResult("failed"), "Failed");
});

test("parseTaskQueueRunningItemView ignores queued, completed, and failed items", () => {
  const view = parseTaskQueueRunningItemView([
    queued,
    {
      ...queued,
      id: "queue-done",
      status: "completed",
      resultStatus: "waiting_for_approval",
      startedAt: "2026-12-11T09:01:00.000Z",
      finishedAt: "2026-12-11T09:01:08.000Z",
    },
    {
      ...queued,
      id: "queue-failed",
      status: "failed",
      resultStatus: "failed",
      error: "Architecture failed.",
      startedAt: "2026-12-11T09:03:00.000Z",
      finishedAt: "2026-12-11T09:03:04.000Z",
    },
  ]);
  assert.equal(view.hasRunning, false);
  assert.equal(view.runningCount, 0);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningQueueItemId, null);
  assert.equal(view.runningProjectId, null);
});

test("parseTaskQueueRunningItemView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueRunningItemView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueRunningItemView([{ id: "queue-1" }]), /invalid/);
});
