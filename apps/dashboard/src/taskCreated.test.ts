import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskCreatedApproval,
  formatTaskCreatedState,
  formatTaskCreatedStatus,
  formatTaskCreatedTime,
  parseTaskCreatedView,
} from "./taskCreated";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task created time created task",
  description: "Task created time created details",
  status: "pending",
  createdAt: "2026-12-11T04:40:00.000Z",
  updatedAt: "2026-12-11T04:40:00.000Z",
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
  createdAt: "2026-12-11T04:40:00.000Z",
  updatedAt: "2026-12-11T04:40:00.000Z",
};

test("parseTaskCreatedView reads a created task time", () => {
  const view = parseTaskCreatedView(task, workflow);
  assert.equal(view.createdAt, "2026-12-11T04:40:00.000Z");
  assert.equal(view.updatedAt, "2026-12-11T04:40:00.000Z");
  assert.equal(view.status, "pending");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskCreatedTime(view.createdAt), "2026-12-11T04:40:00.000Z");
  assert.equal(formatTaskCreatedStatus(view.status), "Pending");
  assert.equal(formatTaskCreatedState(view.state), "TASK_CREATED");
  assert.equal(formatTaskCreatedApproval(view.approvalStatus), "Not requested");
});

test("parseTaskCreatedView keeps the created time after status changes and workflow advance", () => {
  const advanced = parseTaskCreatedView(
    {
      ...task,
      status: "in_progress",
      updatedAt: "2026-12-11T04:41:00.000Z",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskCreatedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.createdAt, "2026-12-11T04:40:00.000Z");
  assert.equal(advanced.updatedAt, "2026-12-11T04:41:00.000Z");
  assert.equal(formatTaskCreatedStatus(advanced.status), "In progress");
  assert.equal(formatTaskCreatedState(advanced.state), "ARCHITECTURE");
  assert.equal(pending.createdAt, "2026-12-11T04:40:00.000Z");
  assert.equal(formatTaskCreatedApproval(pending.approvalStatus), "Pending");
});

test("parseTaskCreatedView reads approved, done, blocked, rejected, and missing-workflow tasks", () => {
  const approved = parseTaskCreatedView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task created time approved task",
      status: "done",
      createdAt: "2026-12-11T04:42:00.000Z",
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
  const sibling = parseTaskCreatedView(
    {
      ...task,
      id: "task-3",
      title: "Task created time other task",
      status: "blocked",
      createdAt: "2026-12-11T04:40:01.000Z",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
    },
  );
  const missing = parseTaskCreatedView(task, null);
  const rejected = parseTaskCreatedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.createdAt, "2026-12-11T04:42:00.000Z");
  assert.equal(formatTaskCreatedStatus(approved.status), "Done");
  assert.equal(formatTaskCreatedApproval(approved.approvalStatus), "Approved");
  assert.equal(sibling.createdAt, "2026-12-11T04:40:01.000Z");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskCreatedStatus(sibling.status), "Blocked");
  assert.equal(missing.createdAt, "2026-12-11T04:40:00.000Z");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskCreatedState(missing.state), "No workflow");
  assert.equal(formatTaskCreatedApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskCreatedApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskCreatedTime("not-a-time"), "not-a-time");
});

test("parseTaskCreatedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskCreatedView({ id: "task-1" }, workflow), /invalid/);
});
