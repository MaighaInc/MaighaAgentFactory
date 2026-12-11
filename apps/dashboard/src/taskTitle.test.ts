import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskTitleApproval,
  formatTaskTitleState,
  formatTaskTitleStatus,
  parseTaskTitleStatus,
} from "./taskTitle";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task title created task",
  description: "Task title created task",
  status: "pending",
  createdAt: "2026-12-11T04:00:00.000Z",
  updatedAt: "2026-12-11T04:00:00.000Z",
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
  createdAt: "2026-12-11T04:00:00.000Z",
  updatedAt: "2026-12-11T04:00:00.000Z",
};

test("parseTaskTitleStatus reads a created task title", () => {
  const status = parseTaskTitleStatus(task, workflow);
  assert.equal(status.title, "Task title created task");
  assert.equal(status.status, "pending");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(formatTaskTitleStatus(status.status), "Pending");
  assert.equal(formatTaskTitleState(status.state), "TASK_CREATED");
  assert.equal(formatTaskTitleApproval(status.approvalStatus), "Not requested");
});

test("parseTaskTitleStatus keeps the title after the workflow advances", () => {
  const advanced = parseTaskTitleStatus(task, {
    ...workflow,
    state: "ARCHITECTURE",
  });
  const pending = parseTaskTitleStatus(
    { ...task, status: "in_progress" },
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  assert.equal(advanced.title, "Task title created task");
  assert.equal(formatTaskTitleState(advanced.state), "ARCHITECTURE");
  assert.equal(pending.title, "Task title created task");
  assert.equal(formatTaskTitleStatus(pending.status), "In progress");
  assert.equal(formatTaskTitleApproval(pending.approvalStatus), "Pending");
});

test("parseTaskTitleStatus reads approved, completed, rejected, and missing-workflow tasks", () => {
  const approved = parseTaskTitleStatus(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task title approved task",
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
  const sibling = parseTaskTitleStatus(
    {
      ...task,
      id: "task-3",
      title: "Task title other task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
    },
  );
  const missing = parseTaskTitleStatus(task, null);
  const rejected = parseTaskTitleStatus(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.title, "Task title approved task");
  assert.equal(formatTaskTitleStatus(approved.status), "Done");
  assert.equal(formatTaskTitleApproval(approved.approvalStatus), "Approved");
  assert.equal(sibling.title, "Task title other task");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskTitleStatus(sibling.status), "Blocked");
  assert.equal(missing.title, "Task title created task");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskTitleState(missing.state), "No workflow");
  assert.equal(formatTaskTitleApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskTitleApproval(rejected.approvalStatus), "Rejected");
});

test("parseTaskTitleStatus rejects an invalid payload", () => {
  assert.throws(() => parseTaskTitleStatus({ id: "task-1" }, workflow), /invalid/);
});
