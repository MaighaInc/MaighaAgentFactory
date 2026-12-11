import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskWorkflowState,
  formatTaskWorkflowStateApproval,
  formatTaskWorkflowStateStatus,
  formatTaskWorkflowStateStep,
  parseTaskWorkflowStateView,
} from "./taskWorkflowState";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task workflow state created task",
  description: "Task workflow state created details",
  status: "pending",
  createdAt: "2026-12-11T05:50:00.000Z",
  updatedAt: "2026-12-11T05:50:00.000Z",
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
  createdAt: "2026-12-11T05:50:00.000Z",
  updatedAt: "2026-12-11T05:50:00.000Z",
};

test("parseTaskWorkflowStateView reads a created task workflow state", () => {
  const view = parseTaskWorkflowStateView(task, workflow);
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(formatTaskWorkflowState(view.state), "TASK_CREATED");
  assert.equal(view.step, 1);
  assert.equal(view.totalSteps, 9);
  assert.equal(formatTaskWorkflowStateStep(view.step, view.totalSteps), "1 of 9");
  assert.equal(view.status, "pending");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskWorkflowStateStatus(view.status), "Pending");
  assert.equal(formatTaskWorkflowStateApproval(view.approvalStatus), "Not requested");
});

test("parseTaskWorkflowStateView reads the later state after workflow advance", () => {
  const advanced = parseTaskWorkflowStateView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const development = parseTaskWorkflowStateView(task, {
    ...workflow,
    state: "DEVELOPMENT",
  });
  const pending = parseTaskWorkflowStateView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(formatTaskWorkflowState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskWorkflowStateStep(advanced.step, advanced.totalSteps), "2 of 9");
  assert.equal(formatTaskWorkflowStateStatus(advanced.status), "In progress");
  assert.equal(formatTaskWorkflowState(development.state), "DEVELOPMENT");
  assert.equal(formatTaskWorkflowStateStep(development.step, development.totalSteps), "3 of 9");
  assert.equal(formatTaskWorkflowState(pending.state), "HUMAN_APPROVAL");
  assert.equal(formatTaskWorkflowStateStep(pending.step, pending.totalSteps), "7 of 9");
  assert.equal(formatTaskWorkflowStateApproval(pending.approvalStatus), "Pending");
});

test("parseTaskWorkflowStateView reads approved, done, blocked, rejected, and missing-workflow tasks", () => {
  const approved = parseTaskWorkflowStateView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task workflow state approved task",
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
  const completed = parseTaskWorkflowStateView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskWorkflowStateView(
    {
      ...task,
      id: "task-3",
      title: "Task workflow state other task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "TESTING",
    },
  );
  const missing = parseTaskWorkflowStateView(task, null);
  const rejected = parseTaskWorkflowStateView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(formatTaskWorkflowState(approved.state), "HUMAN_APPROVAL");
  assert.equal(formatTaskWorkflowStateStatus(approved.status), "Done");
  assert.equal(formatTaskWorkflowStateApproval(approved.approvalStatus), "Approved");
  assert.equal(formatTaskWorkflowState(completed.state), "COMPLETED");
  assert.equal(formatTaskWorkflowStateStep(completed.step, completed.totalSteps), "9 of 9");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskWorkflowState(sibling.state), "TESTING");
  assert.equal(formatTaskWorkflowStateStep(sibling.step, sibling.totalSteps), "4 of 9");
  assert.equal(formatTaskWorkflowStateStatus(sibling.status), "Blocked");
  assert.equal(missing.state, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskWorkflowStateStep(missing.step, missing.totalSteps), "None");
  assert.equal(formatTaskWorkflowStateApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskWorkflowStateApproval(rejected.approvalStatus), "Rejected");
});

test("parseTaskWorkflowStateView rejects an invalid payload", () => {
  assert.throws(() => parseTaskWorkflowStateView({ id: "task-1" }, workflow), /invalid/);
});
