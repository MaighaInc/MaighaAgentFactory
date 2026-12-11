import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueProcessAllCount,
  formatTaskQueueProcessAllFlag,
  formatTaskQueueProcessAllLabel,
  formatTaskQueueProcessAllResult,
  formatTaskQueueProcessAllStatus,
  parseTaskQueueProcessAllView,
  toTaskQueueProcessAllView,
} from "./taskQueueProcessAll";
import { parseWorkflowQueueItem } from "./workflowQueue";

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

const later = {
  ...queued,
  id: "queue-2",
  workflowId: "workflow-2",
  taskId: "task-2",
};

const completed = {
  ...queued,
  id: "queue-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
};

const completedLater = {
  ...later,
  id: "queue-done-2",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:01:09.000Z",
  finishedAt: "2026-12-11T09:01:16.000Z",
};

test("parseTaskQueueProcessAllView reports an empty queue that cannot be processed", () => {
  const view = parseTaskQueueProcessAllView([]);
  assert.equal(view.canProcess, false);
  assert.equal(formatTaskQueueProcessAllFlag(view.canProcess), "No");
  assert.equal(view.reason, "No queued workflow");
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueProcessAllLabel(view.nextQueueItemId), "None");
  assert.equal(formatTaskQueueProcessAllCount(view.processedCount), "None");
  assert.equal(formatTaskQueueProcessAllStatus(view.processedStatus), "None");
  assert.equal(formatTaskQueueProcessAllResult(view.processedResult), "None");
});

test("parseTaskQueueProcessAllView reports queued items and every processed result", () => {
  const ready = parseTaskQueueProcessAllView([completed, queued, later]);
  const processed = toTaskQueueProcessAllView(
    [],
    [parseWorkflowQueueItem(completed), parseWorkflowQueueItem(completedLater)],
  );
  const failed = toTaskQueueProcessAllView([], [parseWorkflowQueueItem({
    ...queued,
    status: "failed",
    resultStatus: "failed",
    error: "Architecture failed.",
  })]);
  const empty = toTaskQueueProcessAllView([], []);
  assert.equal(ready.canProcess, true);
  assert.equal(ready.reason, "Ready to process");
  assert.equal(ready.queuedCount, 2);
  assert.equal(ready.nextQueueItemId, "queue-1");
  assert.equal(ready.nextWorkflowId, "workflow-1");
  assert.equal(formatTaskQueueProcessAllStatus(ready.nextStatus), "Queued");
  assert.equal(processed.canProcess, false);
  assert.equal(processed.processedCount, 2);
  assert.equal(formatTaskQueueProcessAllCount(processed.processedCount), "2");
  assert.equal(processed.processedQueueItemId, "queue-done-2");
  assert.equal(processed.processedWorkflowId, "workflow-2");
  assert.equal(processed.processedTaskId, "task-2");
  assert.equal(formatTaskQueueProcessAllStatus(processed.processedStatus), "Completed");
  assert.equal(formatTaskQueueProcessAllResult(processed.processedResult), "Waiting for approval");
  assert.equal(failed.processedStatus, "failed");
  assert.equal(formatTaskQueueProcessAllResult(failed.processedResult), "Failed");
  assert.equal(failed.processedError, "Architecture failed.");
  assert.equal(empty.processedCount, 0);
  assert.equal(formatTaskQueueProcessAllStatus("running"), "Running");
  assert.equal(formatTaskQueueProcessAllResult("completed"), "Completed");
});

test("parseTaskQueueProcessAllView ignores running and completed items when counting queued workflows", () => {
  const view = parseTaskQueueProcessAllView([
    { ...queued, id: "queue-running", status: "running" },
    completed,
    later,
  ]);
  assert.equal(view.canProcess, true);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.nextQueueItemId, "queue-2");
  assert.equal(view.nextTaskId, "task-2");
});

test("parseTaskQueueProcessAllView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueProcessAllView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueProcessAllView([{ id: "queue-1" }]), /invalid/);
  assert.throws(() => parseTaskQueueProcessAllView([], { id: "queue-1" }), /invalid/);
  assert.throws(() => parseTaskQueueProcessAllView([], [{ id: "queue-1" }]), /invalid/);
});
