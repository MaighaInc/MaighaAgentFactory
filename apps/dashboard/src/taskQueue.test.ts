import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskQueueApproval,
  formatTaskQueueFlag,
  formatTaskQueueLabel,
  formatTaskQueueResult,
  formatTaskQueueStatus,
  formatTaskQueueTaskStatus,
  formatTaskQueueWorkflowState,
  parseTaskQueueView,
  toTaskQueueView,
} from "./taskQueue";
import { parseTask } from "./tasks";
import { parseWorkflow } from "./workflows";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task queue created task",
  description: "Task queue created details",
  status: "pending",
  createdAt: "2026-12-11T08:40:00.000Z",
  updatedAt: "2026-12-11T08:40:00.000Z",
};

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-11T08:40:00.000Z",
  updatedAt: "2026-12-11T08:40:00.000Z",
};

const queued = {
  id: "queue-1",
  workflowId: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  status: "queued",
  resultStatus: null,
  error: null,
  createdAt: "2026-12-11T08:40:00.000Z",
  updatedAt: "2026-12-11T08:40:00.000Z",
  startedAt: null,
  finishedAt: null,
};

test("parseTaskQueueView reports a created task workflow that can be queued", () => {
  const view = parseTaskQueueView(task, workflow);
  assert.equal(view.canQueue, true);
  assert.equal(formatTaskQueueFlag(view.canQueue), "Yes");
  assert.equal(view.reason, "Ready to queue");
  assert.equal(formatTaskQueueFlag(view.queued), "No");
  assert.equal(formatTaskQueueStatus(view.queueStatus), "None");
  assert.equal(formatTaskQueueResult(view.resultStatus), "None");
  assert.equal(formatTaskQueueLabel(view.queueError), "None");
  assert.equal(formatTaskQueueLabel(view.queueItemId), "None");
  assert.equal(formatTaskQueueApproval(view.approvalStatus), "Not requested");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskQueueTaskStatus(view.status), "Pending");
});

test("parseTaskQueueView reports queued, running, completed, and failed items", () => {
  const waiting = parseTaskQueueView(task, workflow, [queued]);
  const running = parseTaskQueueView(task, workflow, [{ ...queued, status: "running", startedAt: "2026-12-11T08:41:00.000Z" }]);
  const completed = parseTaskQueueView(task, { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }, [
    {
      ...queued,
      status: "completed",
      resultStatus: "waiting_for_approval",
      startedAt: "2026-12-11T08:41:00.000Z",
      finishedAt: "2026-12-11T08:41:08.000Z",
    },
  ]);
  const failed = parseTaskQueueView(task, workflow, [
    { ...queued, status: "failed", resultStatus: "failed", error: "Architecture failed." },
  ]);
  const later = toTaskQueueView(parseTask(task), parseWorkflow(workflow), [
    { ...queued, id: "queue-old", status: "completed", resultStatus: "waiting_for_approval" },
    { ...queued, id: "queue-new", status: "queued" },
  ]);
  assert.equal(waiting.canQueue, false);
  assert.equal(waiting.reason, "Already queued or running");
  assert.equal(formatTaskQueueStatus(waiting.queueStatus), "Queued");
  assert.equal(waiting.queueItemId, "queue-1");
  assert.equal(running.canQueue, false);
  assert.equal(formatTaskQueueStatus(running.queueStatus), "Running");
  assert.equal(completed.canQueue, true);
  assert.equal(completed.reason, "Ready to queue");
  assert.equal(formatTaskQueueStatus(completed.queueStatus), "Completed");
  assert.equal(formatTaskQueueResult(completed.resultStatus), "Waiting for approval");
  assert.equal(formatTaskQueueApproval(completed.approvalStatus), "Pending");
  assert.equal(failed.canQueue, true);
  assert.equal(formatTaskQueueStatus(failed.queueStatus), "Failed");
  assert.equal(formatTaskQueueResult(failed.resultStatus), "Failed");
  assert.equal(failed.queueError, "Architecture failed.");
  assert.equal(later.canQueue, false);
  assert.equal(later.queueItemId, "queue-new");
  assert.equal(formatTaskQueueResult("completed"), "Completed");
});

test("parseTaskQueueView reads sibling and missing-workflow tasks", () => {
  const sibling = parseTaskQueueView(
    { ...task, id: "task-3", title: "Task queue other task", status: "in_progress" },
    { ...workflow, id: "workflow-3", taskId: "task-3", state: "ARCHITECTURE" },
    [{ ...queued, id: "queue-3", workflowId: "workflow-3", taskId: "task-3" }],
  );
  const other = parseTaskQueueView(task, workflow, [{ ...queued, workflowId: "workflow-other" }]);
  const missing = parseTaskQueueView(task, null);
  assert.equal(sibling.canQueue, false);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "ARCHITECTURE");
  assert.equal(formatTaskQueueTaskStatus(sibling.status), "In progress");
  assert.equal(other.canQueue, true);
  assert.equal(other.queueItemId, null);
  assert.equal(missing.canQueue, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskQueueFlag(missing.canQueue), "None");
  assert.equal(formatTaskQueueLabel(missing.reason), "None");
  assert.equal(formatTaskQueueApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskQueueWorkflowState(missing.state), "No workflow");
});

test("parseTaskQueueView rejects an invalid payload", () => {
  assert.throws(() => parseTaskQueueView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskQueueView(task, { id: "workflow-1" }), /invalid/);
  assert.throws(() => parseTaskQueueView(task, workflow, { items: [] }), /invalid/);
  assert.throws(() => parseTaskQueueView(task, workflow, [{ id: "queue-1" }]), /invalid/);
});
