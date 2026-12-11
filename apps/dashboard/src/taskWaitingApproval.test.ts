import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskWaitingApproval,
  formatTaskWaitingApprovalState,
  formatTaskWaitingApprovalStatus,
  formatTaskWaitingApprovalTaskStatus,
  isTaskWaitingForApproval,
  parseTaskWaitingApprovalView,
} from "./taskWaitingApproval";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task waiting approval created task",
  description: "Task waiting approval created details",
  status: "pending",
  createdAt: "2026-12-11T06:10:00.000Z",
  updatedAt: "2026-12-11T06:10:00.000Z",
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
  createdAt: "2026-12-11T06:10:00.000Z",
  updatedAt: "2026-12-11T06:10:00.000Z",
};

test("parseTaskWaitingApprovalView reports that a created task is not waiting for approval", () => {
  const view = parseTaskWaitingApprovalView(task, workflow);
  assert.equal(view.waiting, false);
  assert.equal(formatTaskWaitingApproval(view.waiting), "No");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskWaitingApprovalStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskWaitingApprovalTaskStatus(view.status), "Pending");
  assert.equal(formatTaskWaitingApprovalState(view.state), "TASK_CREATED");
});

test("parseTaskWaitingApprovalView reports waiting only while approval is pending", () => {
  const advanced = parseTaskWaitingApprovalView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskWaitingApprovalView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.waiting, false);
  assert.equal(formatTaskWaitingApproval(advanced.waiting), "No");
  assert.equal(formatTaskWaitingApprovalState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskWaitingApprovalTaskStatus(advanced.status), "In progress");
  assert.equal(pending.waiting, true);
  assert.equal(formatTaskWaitingApproval(pending.waiting), "Yes");
  assert.equal(isTaskWaitingForApproval("HUMAN_APPROVAL", "pending"), true);
  assert.equal(formatTaskWaitingApprovalStatus(pending.approvalStatus), "Pending");
  assert.equal(formatTaskWaitingApprovalState(pending.state), "HUMAN_APPROVAL");
});

test("parseTaskWaitingApprovalView treats approved, rejected, completed, and missing-workflow tasks as not waiting", () => {
  const approved = parseTaskWaitingApprovalView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task waiting approval approved task",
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
  const completed = parseTaskWaitingApprovalView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskWaitingApprovalView(
    {
      ...task,
      id: "task-3",
      title: "Task waiting approval other task",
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
  const missing = parseTaskWaitingApprovalView(task, null);
  const rejected = parseTaskWaitingApprovalView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.waiting, false);
  assert.equal(formatTaskWaitingApprovalStatus(approved.approvalStatus), "Approved");
  assert.equal(formatTaskWaitingApprovalTaskStatus(approved.status), "Done");
  assert.equal(completed.waiting, false);
  assert.equal(formatTaskWaitingApprovalState(completed.state), "COMPLETED");
  assert.equal(sibling.waiting, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskWaitingApprovalTaskStatus(sibling.status), "Blocked");
  assert.equal(missing.waiting, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskWaitingApprovalStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskWaitingApprovalState(missing.state), "No workflow");
  assert.equal(rejected.waiting, false);
  assert.equal(formatTaskWaitingApprovalStatus(rejected.approvalStatus), "Rejected");
  assert.equal(isTaskWaitingForApproval("DEPLOYMENT", "approved"), false);
});

test("parseTaskWaitingApprovalView rejects an invalid payload", () => {
  assert.throws(() => parseTaskWaitingApprovalView({ id: "task-1" }, workflow), /invalid/);
});
