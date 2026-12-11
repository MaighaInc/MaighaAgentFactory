import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueWorkflowRunningFlag,
  formatTaskQueueWorkflowRunningLabel,
  formatTaskQueueWorkflowRunningResult,
  formatTaskQueueWorkflowRunningStatus,
  parseTaskQueueWorkflowRunningView,
} from "./taskQueueWorkflowRunning";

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
  status: "running",
  startedAt: "2026-12-11T09:02:00.000Z",
  updatedAt: "2026-12-11T09:02:00.000Z",
};

const otherRunning = {
  ...running,
  id: "queue-other",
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
};

test("parseTaskQueueWorkflowRunningView reports that no queue item is running for the workflow", () => {
  const view = parseTaskQueueWorkflowRunningView([queued, otherRunning, completed], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasRunning, false);
  assert.equal(formatTaskQueueWorkflowRunningFlag(view.hasRunning), "No");
  assert.equal(view.reason, "No workflow queue item is running for this workflow");
  assert.equal(view.runningCount, 0);
  assert.equal(view.queuedCount, 1);
  assert.equal(formatTaskQueueWorkflowRunningLabel(view.runningQueueItem), "None");
  assert.equal(formatTaskQueueWorkflowRunningStatus(view.runningStatus), "None");
  assert.equal(formatTaskQueueWorkflowRunningResult(view.runningResult), "None");
  assert.equal(formatTaskQueueWorkflowRunningFlag(null), "None");
});

test("parseTaskQueueWorkflowRunningView reports that no workflow is recorded for the task", () => {
  const view = parseTaskQueueWorkflowRunningView([running], "project-1", "task-1", null);
  assert.equal(view.hasRunning, false);
  assert.equal(view.reason, "No workflow is recorded for this task");
  assert.equal(view.workflowId, null);
  assert.equal(view.runningQueueItem, null);
});

test("parseTaskQueueWorkflowRunningView shows the running item for the selected workflow", () => {
  const view = parseTaskQueueWorkflowRunningView([completed, otherRunning, running, queued], "project-1", "task-1", "workflow-1");
  assert.equal(view.hasRunning, true);
  assert.equal(formatTaskQueueWorkflowRunningFlag(view.hasRunning), "Yes");
  assert.equal(view.reason, "A workflow queue item is running for this workflow");
  assert.equal(view.runningCount, 1);
  assert.equal(view.queuedCount, 1);
  assert.equal(view.runningQueueItem, "queue-running");
  assert.equal(view.runningWorkflow, "workflow-1");
  assert.equal(view.runningTask, "task-1");
  assert.equal(view.runningProject, "project-1");
  assert.equal(formatTaskQueueWorkflowRunningStatus(view.runningStatus), "Running");
  assert.equal(formatTaskQueueWorkflowRunningResult(view.runningResult), "None");
  assert.equal(formatTaskQueueWorkflowRunningStatus("queued"), "Queued");
  assert.equal(formatTaskQueueWorkflowRunningStatus("completed"), "Completed");
  assert.equal(formatTaskQueueWorkflowRunningStatus("failed"), "Failed");
  assert.equal(formatTaskQueueWorkflowRunningResult("waiting_for_approval"), "Waiting for approval");
  assert.equal(formatTaskQueueWorkflowRunningResult("failed"), "Failed");
});

test("parseTaskQueueWorkflowRunningView ignores completed and failed items", () => {
  const view = parseTaskQueueWorkflowRunningView(
    [
      completed,
      {
        ...queued,
        id: "queue-failed",
        status: "failed",
        resultStatus: "failed",
        error: "Architecture failed.",
      },
    ],
    "project-1",
    "task-1",
    "workflow-1",
  );
  assert.equal(view.hasRunning, false);
  assert.equal(view.runningCount, 0);
  assert.equal(view.queuedCount, 0);
  assert.equal(view.runningQueueItem, null);
});

test("parseTaskQueueWorkflowRunningView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueWorkflowRunningView({ items: [] }, "project-1", "task-1", "workflow-1"), /invalid/);
  assert.throws(() => parseTaskQueueWorkflowRunningView([{ id: "queue-1" }], "project-1", "task-1", "workflow-1"), /invalid/);
});
