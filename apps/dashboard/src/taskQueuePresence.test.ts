import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueuePresenceFlag,
  formatTaskQueuePresenceLabel,
  formatTaskQueuePresenceStatus,
  parseTaskQueuePresenceView,
} from "./taskQueuePresence";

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

test("parseTaskQueuePresenceView reports that no workflow is queued", () => {
  const view = parseTaskQueuePresenceView([]);
  assert.equal(view.queued, false);
  assert.equal(formatTaskQueuePresenceFlag(view.queued), "No");
  assert.equal(view.reason, "No workflow is queued");
  assert.equal(view.queuedCount, 0);
  assert.equal(view.runningCount, 0);
  assert.equal(formatTaskQueuePresenceLabel(view.nextQueueItemId), "None");
  assert.equal(formatTaskQueuePresenceStatus(view.nextStatus), "None");
  assert.equal(formatTaskQueuePresenceFlag(null), "None");
});

test("parseTaskQueuePresenceView reports queued workflows and the next item", () => {
  const view = parseTaskQueuePresenceView([completed, queued, later]);
  assert.equal(view.queued, true);
  assert.equal(formatTaskQueuePresenceFlag(view.queued), "Yes");
  assert.equal(view.reason, "Workflows are queued");
  assert.equal(view.queuedCount, 2);
  assert.equal(view.runningCount, 0);
  assert.equal(view.nextQueueItemId, "queue-1");
  assert.equal(view.nextWorkflowId, "workflow-1");
  assert.equal(view.nextTaskId, "task-1");
  assert.equal(formatTaskQueuePresenceStatus(view.nextStatus), "Queued");
  assert.equal(formatTaskQueuePresenceStatus("running"), "Running");
  assert.equal(formatTaskQueuePresenceStatus("completed"), "Completed");
  assert.equal(formatTaskQueuePresenceStatus("failed"), "Failed");
});

test("parseTaskQueuePresenceView ignores running and completed items when deciding whether a workflow is queued", () => {
  const view = parseTaskQueuePresenceView([
    { ...queued, id: "queue-running", status: "running" },
    completed,
  ]);
  assert.equal(view.queued, false);
  assert.equal(view.reason, "No workflow is queued");
  assert.equal(view.queuedCount, 0);
  assert.equal(view.runningCount, 1);
  assert.equal(view.nextQueueItemId, null);
});

test("parseTaskQueuePresenceView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueuePresenceView({ items: [] }), /invalid/);
  assert.throws(() => parseTaskQueuePresenceView([{ id: "queue-1" }]), /invalid/);
});
