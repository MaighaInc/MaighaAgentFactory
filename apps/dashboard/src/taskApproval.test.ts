import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskApprovalState,
  formatTaskApprovalStatus,
  formatTaskApprovalTaskStatus,
  parseTaskApprovalView,
} from "./taskApproval";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task approval created task",
  description: "Task approval created details",
  status: "pending",
  createdAt: "2026-12-11T06:00:00.000Z",
  updatedAt: "2026-12-11T06:00:00.000Z",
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
  createdAt: "2026-12-11T06:00:00.000Z",
  updatedAt: "2026-12-11T06:00:00.000Z",
};

test("parseTaskApprovalView reads a created task approval status", () => {
  const view = parseTaskApprovalView(task, workflow);
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskApprovalStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskApprovalTaskStatus(view.status), "Pending");
  assert.equal(formatTaskApprovalState(view.state), "TASK_CREATED");
});

test("parseTaskApprovalView reads pending approval after the workflow reaches human approval", () => {
  const advanced = parseTaskApprovalView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskApprovalView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(formatTaskApprovalStatus(advanced.approvalStatus), "Not requested");
  assert.equal(formatTaskApprovalState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskApprovalTaskStatus(advanced.status), "In progress");
  assert.equal(formatTaskApprovalStatus(pending.approvalStatus), "Pending");
  assert.equal(formatTaskApprovalState(pending.state), "HUMAN_APPROVAL");
});

test("parseTaskApprovalView reads approved, done, blocked, rejected, and missing-workflow tasks", () => {
  const approved = parseTaskApprovalView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task approval approved task",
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
  const completed = parseTaskApprovalView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskApprovalView(
    {
      ...task,
      id: "task-3",
      title: "Task approval other task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  const missing = parseTaskApprovalView(task, null);
  const rejected = parseTaskApprovalView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(formatTaskApprovalStatus(approved.approvalStatus), "Approved");
  assert.equal(formatTaskApprovalTaskStatus(approved.status), "Done");
  assert.equal(formatTaskApprovalStatus(completed.approvalStatus), "Approved");
  assert.equal(formatTaskApprovalState(completed.state), "COMPLETED");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskApprovalStatus(sibling.approvalStatus), "Pending");
  assert.equal(formatTaskApprovalTaskStatus(sibling.status), "Blocked");
  assert.equal(missing.approvalStatus, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskApprovalStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskApprovalState(missing.state), "No workflow");
  assert.equal(formatTaskApprovalStatus(rejected.approvalStatus), "Rejected");
});

test("parseTaskApprovalView rejects an invalid payload", () => {
  assert.throws(() => parseTaskApprovalView({ id: "task-1" }, workflow), /invalid/);
});
