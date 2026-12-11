import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowCompletedResultFlag,
  formatTaskQueueWorkflowCompletedResultLabel,
  formatTaskQueueWorkflowCompletedResultStatus,
  formatTaskQueueWorkflowCompletedResultValue,
  parseTaskQueueWorkflowCompletedResultView,
} from "./taskQueueWorkflowCompletedResult";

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
  status: "completed",
  resultStatus: "completed",
  startedAt: "2026-12-11T09:01:00.000Z",
  finishedAt: "2026-12-11T09:01:08.000Z",
  updatedAt: "2026-12-11T09:01:08.000Z",
};

const later = {
  ...queued,
  id: "queue-done",
  status: "completed",
  resultStatus: "waiting_for_approval",
  startedAt: "2026-12-11T09:02:00.000Z",
  finishedAt: "2026-12-11T09:02:08.000Z",
  updatedAt: "2026-12-11T09:02:08.000Z",
};

const other = {
  ...later,
  id: "queue-other",
  workflowId: "workflow-2",
  projectId: "project-2",
  taskId: "task-2",
  finishedAt: "2026-12-11T09:03:08.000Z",
  updatedAt: "2026-12-11T09:03:08.000Z",
};

test("parseTaskQueueWorkflowCompletedResultView reports that no completed queue result is recorded for the workflow", () => {
  const view = parseTaskQueueWorkflowCompletedResultView([queued, other], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasResult, false);
  assert.equal(formatTaskQueueWorkflowCompletedResultFlag(view.hasResult), "No");
  assert.equal(view.reason, "No completed workflow queue result is recorded for this workflow");
  assert.equal(view.completedCount, 0);
  assert.equal(formatTaskQueueWorkflowCompletedResultLabel(view.completedResult), "None");
  assert.equal(formatTaskQueueWorkflowCompletedResultLabel(view.completedQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowCompletedResultStatus(view.completedStatus), "None");
  assert.equal(formatTaskQueueWorkflowCompletedResultValue(view.completedResult), "None");
  assert.equal(formatTaskQueueWorkflowCompletedResultFlag(null), "None");
});

test("parseTaskQueueWorkflowCompletedResultView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowCompletedResultView([later], "project-1", "task-1", null);
  assert.equal(view.hasResult, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.completedQueueItem, null);
});

test("parseTaskQueueWorkflowCompletedResultView shows the latest completed result for the selected workflow", () => {
  const view = parseTaskQueueWorkflowCompletedResultView([earlier, later, other], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasResult, true);
  assert.equal(formatTaskQueueWorkflowCompletedResultFlag(view.hasResult), "Yes");
  assert.equal(view.reason, "A completed workflow queue result is recorded for this workflow");
  assert.equal(view.completedCount, 2);
  assert.equal(formatTaskQueueWorkflowCompletedResultValue(view.completedResult), "Waiting for approval");
  assert.equal(view.completedQueueItem, "queue-done");
  assert.equal(view.completedWorkflow, "workflow-1");
  assert.equal(view.completedTask, "task-1");
  assert.equal(view.completedProject, "project-1");
  assert.equal(formatTaskQueueWorkflowCompletedResultStatus(view.completedStatus), "Completed");
  assert.equal(formatTaskQueueWorkflowCompletedResultLabel(view.completedError), "None");
  assert.equal(formatTaskQueueWorkflowCompletedResultStatus("queued"), "Queued");
  assert.equal(formatTaskQueueWorkflowCompletedResultStatus("running"), "Running");
  assert.equal(formatTaskQueueWorkflowCompletedResultStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowCompletedResultValue("completed"), "Completed");
  assert.equal(formatTaskQueueWorkflowCompletedResultValue("failed"), "Failed");
});

test("parseTaskQueueWorkflowCompletedResultView ignores a completed item that has no result", () => {
  const view = parseTaskQueueWorkflowCompletedResultView([{ ...later, resultStatus: null }], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasResult, false);
  assert.equal(view.reason, "No completed workflow queue result is recorded for this workflow");
  assert.equal(view.completedCount, 1);
  assert.equal(view.completedResult, null);
  assert.equal(view.completedQueueItem, "queue-done");
});

test("parseTaskQueueWorkflowCompletedResultView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowCompletedResultView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowCompletedResultView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
