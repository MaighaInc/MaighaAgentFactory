import assert from "node:assert/strict";
import test from "node:test";
import { formatTaskQueueEmptyFlag, parseTaskQueueEmptyView } from "./taskQueueEmpty";

const base = {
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

test("parseTaskQueueEmptyView reports an empty queue when no items are recorded", () => {
  const view = parseTaskQueueEmptyView([]);
  assert.equal(view.empty, true);
  assert.equal(formatTaskQueueEmptyFlag(view.empty), "Yes");
  assert.equal(view.reason, "The workflow queue is empty");
  assert.equal(view.itemCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.runningCount, 0);
  assert.equal(formatTaskQueueEmptyFlag(null), "None");
});

test("parseTaskQueueEmptyView reports that a queued item means the queue is not empty", () => {
  const view = parseTaskQueueEmptyView([
    base,
    {
      ...base,
      id: "queue-done",
      status: "completed",
      resultStatus: "waiting_for_approval",
      startedAt: "2026-12-11T09:01:00.000Z",
      finishedAt: "2026-12-11T09:01:08.000Z",
    },
  ]);
  assert.equal(view.empty, false);
  assert.equal(formatTaskQueueEmptyFlag(view.empty), "No");
  assert.equal(view.reason, "The workflow queue is not empty");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.completedCount, 1);
});

test("parseTaskQueueEmptyView treats completed and failed items as an empty active queue", () => {
  const view = parseTaskQueueEmptyView([
    {
      ...base,
      status: "completed",
      resultStatus: "waiting_for_approval",
      startedAt: "2026-12-11T09:01:00.000Z",
      finishedAt: "2026-12-11T09:01:08.000Z",
    },
    {
      ...base,
      id: "queue-failed",
      status: "failed",
      resultStatus: "failed",
      error: "Architecture failed.",
      startedAt: "2026-12-11T09:03:00.000Z",
      finishedAt: "2026-12-11T09:03:04.000Z",
    },
  ]);
  assert.equal(view.empty, true);
  assert.equal(view.reason, "The workflow queue is empty");
  assert.equal(view.itemCount, 2);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.runningCount, 0);
  assert.equal(view.completedCount, 1);
  assert.equal(view.failedCount, 1);
});

test("parseTaskQueueEmptyView reports that a running item means the queue is not empty", () => {
  const view = parseTaskQueueEmptyView([
    { ...base, status: "running", startedAt: "2026-12-11T09:01:00.000Z" },
  ]);
  assert.equal(view.empty, false);
  assert.equal(view.runningCount, 1);
  assert.equal(view.reason, "The workflow queue is not empty");
});

test("parseTaskQueueEmptyView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueEmptyView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueEmptyView([{ id: "queue-1" }]), /invalid/);
});
