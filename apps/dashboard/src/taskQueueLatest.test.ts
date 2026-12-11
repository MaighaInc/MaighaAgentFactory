import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueLatestFlag,
  formatTaskQueueLatestLabel,
  formatTaskQueueLatestResult,
  formatTaskQueueLatestStatus,
  parseTaskQueueLatestView,
} from "./taskQueueLatest";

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
  workflowId: "workflow-done",
  taskId: "task-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
  updatedAt: "2026-12-11T09:01:08.000Z",
};

const failed = {
  ...queued,
  id: "queue-failed",
  workflowId: "workflow-failed",
  taskId: "task-failed",
  projectId: "project-failed",
  status: "failed",
  resultStatus: "failed",
  error: "Architecture failed.",
  startedAt: "2026-12-11T09:03:00.000Z",
  finishedAt: "2026-12-11T09:03:04.000Z",
  updatedAt: "2026-12-11T09:03:04.000Z",
};

test("parseTaskQueueLatestView reports that no queue item is recorded", () => {
  const view = parseTaskQueueLatestView([]);
  assert.equal(view.hasItem, false);
  assert.equal(formatTaskQueueLatestFlag(view.hasItem), "No");
  assert.equal(view.reason, "No workflow queue item is recorded");
  assert.equal(view.itemCount, 0);
  assert.equal(formatTaskQueueLatestLabel(view.latestQueueItemId), "None");
  assert.equal(formatTaskQueueLatestStatus(view.latestStatus), "None");
  assert.equal(formatTaskQueueLatestResult(view.latestResult), "None");
  assert.equal(formatTaskQueueLatestLabel(view.latestError), "None");
  assert.equal(formatTaskQueueLatestFlag(null), "None");
});

test("parseTaskQueueLatestView reports the most recently updated queue item", () => {
  const view = parseTaskQueueLatestView([queued, completed, failed]);
  assert.equal(view.hasItem, true);
  assert.equal(formatTaskQueueLatestFlag(view.hasItem), "Yes");
  assert.equal(view.reason, "A workflow queue item is recorded");
  assert.equal(view.itemCount, 3);
  assert.equal(view.latestQueueItemId, "queue-failed");
  assert.equal(view.latestWorkflowId, "workflow-failed");
  assert.equal(view.latestTaskId, "task-failed");
  assert.equal(view.latestProjectId, "project-failed");
  assert.equal(formatTaskQueueLatestStatus(view.latestStatus), "Failed");
  assert.equal(formatTaskQueueLatestResult(view.latestResult), "Failed");
  assert.equal(view.latestError, "Architecture failed.");
  const later = parseTaskQueueLatestView([
    failed,
    { ...queued, updatedAt: "2026-12-11T09:04:00.000Z" },
  ]);
  assert.equal(later.latestQueueItemId, "queue-1");
  assert.equal(formatTaskQueueLatestStatus(later.latestStatus), "Queued");
  assert.equal(formatTaskQueueLatestResult(later.latestResult), "None");
  assert.equal(formatTaskQueueLatestStatus("running"), "Running");
  assert.equal(formatTaskQueueLatestStatus("completed"), "Completed");
  assert.equal(formatTaskQueueLatestResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueLatestResult("completed"), "Completed");
});

test("parseTaskQueueLatestView keeps the later item when update times match", () => {
  const view = parseTaskQueueLatestView([
    completed,
    { ...queued, id: "queue-same-time", updatedAt: completed.updatedAt },
  ]);
  assert.equal(view.latestQueueItemId, "queue-same-time");
  assert.equal(view.itemCount, 2);
});

test("parseTaskQueueLatestView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueLatestView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueLatestView([{ id: "queue-1" }]), /invalid/);
});
