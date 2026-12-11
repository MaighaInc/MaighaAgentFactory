import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueItemByIdFlag,
  formatTaskQueueItemByIdLabel,
  formatTaskQueueItemByIdResult,
  formatTaskQueueItemByIdStatus,
  normalizeQueueItemId,
  parseTaskQueueItemByIdView,
} from "./taskQueueItemById";

const item = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "completed",
  resultStatus: "waiting_for_approval",
  error: null,
  createdAt: "2026-12-11T11:05:51.602Z",
  updatedAt: "2026-12-11T11:06:02.433Z",
  startedAt: "2026-12-11T11:05:57.439Z",
  finishedAt: "2026-12-11T11:06:02.433Z",
};

test("parseTaskQueueItemByIdView reports that no queue item is recorded", () => {
  const view = parseTaskQueueItemByIdView(null);
  assert.equal(view.hasItem, false);
  assert.equal(formatTaskQueueItemByIdFlag(view.hasItem), "No");
  assert.equal(view.reason, "No workflow queue item is recorded");
  assert.equal(formatTaskQueueItemByIdLabel(view.queueItemId), "None");
  assert.equal(formatTaskQueueItemByIdStatus(view.status), "None");
  assert.equal(formatTaskQueueItemByIdResult(view.resultStatus), "None");
  assert.equal(formatTaskQueueItemByIdFlag(null), "None");
});

test("parseTaskQueueItemByIdView reads one queue item by id", () => {
  const view = parseTaskQueueItemByIdView(item, "queue-1");
  assert.equal(view.hasItem, true);
  assert.equal(formatTaskQueueItemByIdFlag(view.hasItem), "Yes");
  assert.equal(view.reason, "A workflow queue item is recorded for this id");
  assert.equal(view.requestedId, "queue-1");
  assert.equal(view.queueItemId, "queue-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.projectId, "project-1");
  assert.equal(formatTaskQueueItemByIdStatus(view.status), "Completed");
  assert.equal(formatTaskQueueItemByIdResult(view.resultStatus), "Waiting for approval");
  assert.equal(formatTaskQueueItemByIdLabel(view.error), "None");
  assert.equal(formatTaskQueueItemByIdStatus("queued"), "Queued");
  assert.equal(formatTaskQueueItemByIdStatus("running"), "Running");
  assert.equal(formatTaskQueueItemByIdStatus("failed"), "Failed");
  assert.equal(formatTaskQueueItemByIdResult("completed"), "Completed");
  assert.equal(formatTaskQueueItemByIdResult("failed"), "Failed");
  assert.equal(normalizeQueueItemId("  queue-1  "), "queue-1");
});

test("parseTaskQueueItemByIdView keeps a failed queue item error", () => {
  const view = parseTaskQueueItemByIdView({
    ...item,
    id: "queue-2",
    status: "failed",
    resultStatus: "failed",
    error: "A successful Architect Agent run is required.",
  });
  assert.equal(view.queueItemId, "queue-2");
  assert.equal(view.requestedId, "queue-2");
  assert.equal(formatTaskQueueItemByIdStatus(view.status), "Failed");
  assert.equal(formatTaskQueueItemByIdResult(view.resultStatus), "Failed");
  assert.equal(view.error, "A successful Architect Agent run is required.");
});

test("parseTaskQueueItemByIdView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueItemByIdView({ id: "queue-1" }), /invalid/);
  assert.throws(() => parseTaskQueueItemByIdView([]), /invalid/);
});
