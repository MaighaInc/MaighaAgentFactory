import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowNextFlag,
  formatTaskQueueWorkflowNextLabel,
  formatTaskQueueWorkflowNextResult,
  formatTaskQueueWorkflowNextStatus,
  parseTaskQueueWorkflowNextView,
} from "./taskQueueWorkflowNext";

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
  id: "queue-3",
  createdAt: "2026-12-11T09:02:00.000Z",
  updatedAt: "2026-12-11T09:02:00.000Z",
};

const otherQueued = {
  ...queued,
  id: "queue-2",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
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

test("parseTaskQueueWorkflowNextView reports that no queued item is next for the workflow", () => {
  const view = parseTaskQueueWorkflowNextView([otherQueued, completed], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasNext, false);
  assert.equal(formatTaskQueueWorkflowNextFlag(view.hasNext), "No");
  assert.equal(view.reason, "No queued workflow item is next for this workflow");
  assert.equal(view.queuedCount, 0);
  assert.equal(formatTaskQueueWorkflowNextLabel(view.nextQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowNextStatus(view.nextStatus), "None");
  assert.equal(formatTaskQueueWorkflowNextResult(view.nextResult), "None");
  assert.equal(formatTaskQueueWorkflowNextFlag(null), "None");
});

test("parseTaskQueueWorkflowNextView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowNextView([queued], "project-1", "task-1", null);
  assert.equal(view.hasNext, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.nextQueueItem, null);
});

test("parseTaskQueueWorkflowNextView shows the first queued item for the selected workflow", () => {
  const view = parseTaskQueueWorkflowNextView([completed, otherQueued, queued, laterQueued], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasNext, true);
  assert.equal(formatTaskQueueWorkflowNextFlag(view.hasNext), "Yes");
  assert.equal(view.reason, "A queued workflow item is next for this workflow");
  assert.equal(view.queuedCount, 2);
  assert.equal(view.nextQueueItem, "queue-1");
  assert.equal(view.nextWorkflow, "workflow-1");
  assert.equal(view.nextTask, "task-1");
  assert.equal(view.nextProject, "project-1");
  assert.equal(formatTaskQueueWorkflowNextStatus(view.nextStatus), "Queued");
  assert.equal(formatTaskQueueWorkflowNextResult(view.nextResult), "None");
  assert.equal(formatTaskQueueWorkflowNextStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowNextStatus("completed"), "Completed");
  assert.equal(formatTaskQueueWorkflowNextStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowNextResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueWorkflowNextResult("failed"), "Failed");
});

test("parseTaskQueueWorkflowNextView reports no next item after the queued item completes", () => {
  const view = parseTaskQueueWorkflowNextView(
    [{ ...queued, status: "completed", resultStatus: "waiting_for_approval" }],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.hasNext, false);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.nextQueueItem, null);
});

test("parseTaskQueueWorkflowNextView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowNextView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowNextView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
