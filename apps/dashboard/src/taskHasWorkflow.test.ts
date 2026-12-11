import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskHasWorkflow,
  formatTaskHasWorkflowApproval,
  formatTaskHasWorkflowState,
  formatTaskHasWorkflowStatus,
  parseTaskHasWorkflowView,
} from "./taskHasWorkflow";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task has workflow created task",
  description: "Task has workflow created details",
  status: "pending",
  createdAt: "2026-12-11T05:40:00.000Z",
  updatedAt: "2026-12-11T05:40:00.000Z",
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
  createdAt: "2026-12-11T05:40:00.000Z",
  updatedAt: "2026-12-11T05:40:00.000Z",
};

test("parseTaskHasWorkflowView reports that a created task has a workflow", () => {
  const view = parseTaskHasWorkflowView(task, workflow);
  assert.equal(view.hasWorkflow, true);
  assert.equal(formatTaskHasWorkflow(view.hasWorkflow), "Yes");
  assert.equal(view.status, "pending");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskHasWorkflowStatus(view.status), "Pending");
  assert.equal(formatTaskHasWorkflowState(view.state), "TASK_CREATED");
  assert.equal(formatTaskHasWorkflowApproval(view.approvalStatus), "Not requested");
});

test("parseTaskHasWorkflowView keeps a workflow after status changes and workflow advance", () => {
  const advanced = parseTaskHasWorkflowView(
    {
      ...task,
      status: "in_progress",
      updatedAt: "2026-12-11T05:41:00.000Z",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskHasWorkflowView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.hasWorkflow, true);
  assert.equal(formatTaskHasWorkflow(advanced.hasWorkflow), "Yes");
  assert.equal(formatTaskHasWorkflowStatus(advanced.status), "In progress");
  assert.equal(formatTaskHasWorkflowState(advanced.state), "ARCHITECTURE");
  assert.equal(pending.hasWorkflow, true);
  assert.equal(formatTaskHasWorkflowApproval(pending.approvalStatus), "Pending");
});

test("parseTaskHasWorkflowView reads approved, done, blocked, rejected, and missing-workflow tasks", () => {
  const approved = parseTaskHasWorkflowView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task has workflow approved task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-2",
      projectId: "project-2",
      taskId: "task-2",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
    },
  );
  const sibling = parseTaskHasWorkflowView(
    {
      ...task,
      id: "task-3",
      title: "Task has workflow other task",
      status: "blocked",
    },
    null,
  );
  const missing = parseTaskHasWorkflowView(task, null);
  const rejected = parseTaskHasWorkflowView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.hasWorkflow, true);
  assert.equal(formatTaskHasWorkflowStatus(approved.status), "Done");
  assert.equal(formatTaskHasWorkflowApproval(approved.approvalStatus), "Approved");
  assert.equal(sibling.hasWorkflow, false);
  assert.equal(formatTaskHasWorkflow(sibling.hasWorkflow), "No");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskHasWorkflowStatus(sibling.status), "Blocked");
  assert.equal(missing.hasWorkflow, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskHasWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskHasWorkflowApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskHasWorkflowApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskHasWorkflow(true), "Yes");
});

test("parseTaskHasWorkflowView rejects an invalid payload", () => {
  assert.throws(() => parseTaskHasWorkflowView({ id: "task-1" }, workflow), /invalid/);
});
