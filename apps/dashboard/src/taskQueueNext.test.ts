import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueNextFlag,
  formatTaskQueueNextLabel,
  formatTaskQueueNextResult,
  formatTaskQueueNextStatus,
  parseTaskQueueNextView,
} from "./taskQueueNext";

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

const laterQueued = {
  ...queued,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  createdAt: "2026-12-11T09:01:00.000Z",
  updatedAt: "2026-12-11T09:01:00.000Z",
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

test("parseTaskQueueNextView reports that no queued workflow is next", () => {
  const view = parseTaskQueueNextView([]);
  assert.equal(view.hasNext, false);
  assert.equal(formatTaskQueueNextFlag(view.hasNext), "No");
  assert.equal(view.reason, "No queued workflow is next");
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueNextLabel(view.nextQueueItemId), "None");
  assert.equal(formatTaskQueueNextStatus(view.nextStatus), "None");
  assert.equal(formatTaskQueueNextResult(view.nextResult), "None");
  assert.equal(formatTaskQueueNextLabel(view.nextError), "None");
  assert.equal(formatTaskQueueNextFlag(null), "None");
});

test("parseTaskQueueNextView reports the first queued item in submission order", () => {
  const view = parseTaskQueueNextView([completed, queued, laterQueued]);
  assert.equal(view.hasNext, true);
  assert.equal(formatTaskQueueNextFlag(view.hasNext), "Yes");
  assert.equal(view.reason, "A queued workflow is next");
  assert.equal(view.queuedCount, 2);
  assert.equal(view.nextQueueItemId, "queue-1");
  assert.equal(view.nextWorkflowId, "workflow-1");
  assert.equal(view.nextTaskId, "task-1");
  assert.equal(view.nextProjectId, "project-1");
  assert.equal(formatTaskQueueNextStatus(view.nextStatus), "Queued");
  assert.equal(formatTaskQueueNextResult(view.nextResult), "None");
  assert.equal(formatTaskQueueNextStatus("running"), "Running");
  assert.equal(formatTaskQueueNextStatus("completed"), "Completed");
  assert.equal(formatTaskQueueNextStatus("failed"), "Failed");
  assert.equal(formatTaskQueueNextResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueNextResult("completed"), "Completed");
  assert.equal(formatTaskQueueNextResult("failed"), "Failed");
});

test("parseTaskQueueNextView ignores completed, running, and failed items when choosing the next queued item", () => {
  const view = parseTaskQueueNextView([
    completed,
    { ...queued, id: "queue-running", status: "running", startedAt: "2026-12-11T09:02:00.000Z" },
    {
      ...queued,
      id: "queue-failed",
      status: "failed",
      resultStatus: "failed",
      error: "Architecture failed.",
      startedAt: "2026-12-11T09:03:00.000Z",
      finishedAt: "2026-12-11T09:03:04.000Z",
    },
    laterQueued,
  ]);
  assert.equal(view.hasNext, true);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.nextQueueItemId, "queue-2");
  assert.equal(view.nextProjectId, "project-2");
});

test("parseTaskQueueNextView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueNextView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueNextView([{ id: "queue-1" }]), /invalid/);
});
