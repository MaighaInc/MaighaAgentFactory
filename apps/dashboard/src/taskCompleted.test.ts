import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskCompleted,
  formatTaskCompletedFlag,
  formatTaskCompletedStateLabel,
  formatTaskCompletedStatus,
  formatTaskCompletedTaskStatus,
  formatTaskCompletedWorkflowState,
  parseTaskCompletedView,
} from "./taskCompleted";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task completed created task",
  description: "Task completed created details",
  status: "pending",
  createdAt: "2026-12-11T07:10:00.000Z",
  updatedAt: "2026-12-11T07:10:00.000Z",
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
  createdAt: "2026-12-11T07:10:00.000Z",
  updatedAt: "2026-12-11T07:10:00.000Z",
};

test("parseTaskCompletedView reports that a created task workflow is not completed", () => {
  const view = parseTaskCompletedView(task, workflow);
  assert.equal(view.completed, false);
  assert.equal(formatTaskCompleted(view.completed), "No");
  assert.equal(formatTaskCompletedStateLabel(view.completed), "Not completed");
  assert.equal(view.humanInterventionRequired, false);
  assert.equal(formatTaskCompletedFlag(view.humanInterventionRequired), "No");
  assert.equal(view.timedOut, false);
  assert.equal(formatTaskCompletedFlag(view.timedOut), "No");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskCompletedStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskCompletedTaskStatus(view.status), "Pending");
  assert.equal(formatTaskCompletedWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskCompletedView reports deployment as not completed and finished as completed", () => {
  const advanced = parseTaskCompletedView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const deployment = parseTaskCompletedView(task, {
    ...workflow,
    state: "DEPLOYMENT",
    approvalStatus: "approved",
  });
  const finished = parseTaskCompletedView(
    {
      ...task,
      status: "done",
    },
    {
      ...workflow,
      state: "COMPLETED",
      approvalStatus: "approved",
    },
  );
  assert.equal(advanced.completed, false);
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(formatTaskCompletedTaskStatus(advanced.status), "In progress");
  assert.equal(deployment.completed, false);
  assert.equal(formatTaskCompletedStatus(deployment.approvalStatus), "Approved");
  assert.equal(formatTaskCompletedWorkflowState(deployment.state), "DEPLOYMENT");
  assert.equal(finished.completed, true);
  assert.equal(formatTaskCompleted(finished.completed), "Yes");
  assert.equal(formatTaskCompletedStateLabel(finished.completed), "Completed");
  assert.equal(formatTaskCompletedTaskStatus(finished.status), "Done");
  assert.equal(formatTaskCompletedWorkflowState(finished.state), "COMPLETED");
});

test("parseTaskCompletedView reads pending, rejected, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskCompletedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const rejected = parseTaskCompletedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
    humanInterventionRequired: true,
  });
  const sibling = parseTaskCompletedView(
    {
      ...task,
      id: "task-3",
      title: "Task completed other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "COMPLETED",
      approvalStatus: "approved",
    },
  );
  const missing = parseTaskCompletedView(task, null);
  assert.equal(pending.completed, false);
  assert.equal(formatTaskCompletedStatus(pending.approvalStatus), "Pending");
  assert.equal(rejected.completed, false);
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatTaskCompletedStatus(rejected.approvalStatus), "Rejected");
  assert.equal(sibling.completed, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(missing.completed, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskCompletedStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskCompletedWorkflowState(missing.state), "No workflow");
});

test("parseTaskCompletedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskCompletedView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskCompletedView(task, { id: "workflow-1" }), /invalid/);
});
