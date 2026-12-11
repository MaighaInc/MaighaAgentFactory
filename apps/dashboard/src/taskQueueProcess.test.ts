import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueProcessFlag,
  formatTaskQueueProcessLabel,
  formatTaskQueueProcessResult,
  formatTaskQueueProcessStatus,
  parseTaskQueueProcessView,
  toTaskQueueProcessView,
} from "./taskQueueProcess";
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

test("parseTaskQueueProcessView reports an empty queue that cannot be processed", () => {
  const view = parseTaskQueueProcessView([]);
  assert.equal(view.canProcess, false);
  assert.equal(formatTaskQueueProcessFlag(view.canProcess), "No");
  assert.equal(view.reason, "No queued workflow");
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueProcessLabel(view.nextQueueItemId), "None");
  assert.equal(formatTaskQueueProcessLabel(view.nextWorkflowId), "None");
  assert.equal(formatTaskQueueProcessStatus(view.nextStatus), "None");
  assert.equal(formatTaskQueueProcessStatus(view.processedStatus), "None");
  assert.equal(formatTaskQueueProcessResult(view.processedResult), "None");
  assert.equal(formatTaskQueueProcessLabel(view.processedError), "None");
});

test("parseTaskQueueProcessView reports queued items and a processed result", () => {
  const ready = parseTaskQueueProcessView([completed, queued, later]);
  const processed = toTaskQueueProcessView(
    [parseWorkflowQueueItem(completed)],
    parseWorkflowQueueItem(completed),
  );
  const failed = toTaskQueueProcessView([], parseWorkflowQueueItem({
    ...queued,
    status: "failed",
    resultStatus: "failed",
    error: "Architecture failed.",
  }));
  const finished = toTaskQueueProcessView([], parseWorkflowQueueItem({
    ...completed,
    resultStatus: "completed",
  }));
  assert.equal(ready.canProcess, true);
  assert.equal(ready.reason, "Ready to process");
  assert.equal(ready.queuedCount, 2);
  assert.equal(ready.nextQueueItemId, "queue-1");
  assert.equal(ready.nextWorkflowId, "workflow-1");
  assert.equal(ready.nextTaskId, "task-1");
  assert.equal(formatTaskQueueProcessStatus(ready.nextStatus), "Queued");
  assert.equal(processed.canProcess, false);
  assert.equal(processed.processedStatus, "completed");
  assert.equal(formatTaskQueueProcessStatus(processed.processedStatus), "Completed");
  assert.equal(formatTaskQueueProcessResult(processed.processedResult), "Waiting for approval");
  assert.equal(processed.processedWorkflowId, "workflow-1");
  assert.equal(processed.processedQueueItemId, "queue-done");
  assert.equal(failed.processedStatus, "failed");
  assert.equal(formatTaskQueueProcessStatus(failed.processedStatus), "Failed");
  assert.equal(formatTaskQueueProcessResult(failed.processedResult), "Failed");
  assert.equal(failed.processedError, "Architecture failed.");
  assert.equal(formatTaskQueueProcessResult(finished.processedResult), "Completed");
  assert.equal(formatTaskQueueProcessStatus("running"), "Running");
});

test("parseTaskQueueProcessView ignores running and completed items when choosing the next workflow", () => {
  const view = parseTaskQueueProcessView([
    { ...queued, id: "queue-running", status: "running" },
    completed,
    later,
  ]);
  assert.equal(view.canProcess, true);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.nextQueueItemId, "queue-2");
  assert.equal(view.nextTaskId, "task-2");
});

test("parseTaskQueueProcessView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueProcessView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueProcessView([{ id: "queue-1" }]), /invalid/);
  assert.throws(() => parseTaskQueueProcessView([], { id: "queue-1" }), /invalid/);
});
