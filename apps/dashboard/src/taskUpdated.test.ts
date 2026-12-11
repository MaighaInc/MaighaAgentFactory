import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskUpdatedApproval,
  formatTaskUpdatedState,
  formatTaskUpdatedStatus,
  formatTaskUpdatedTime,
  parseTaskUpdatedView,
} from "./taskUpdated";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task last updated created task",
  description: "Task last updated created details",
  status: "pending",
  createdAt: "2026-12-11T05:10:00.000Z",
  updatedAt: "2026-12-11T05:10:00.000Z",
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
  createdAt: "2026-12-11T05:10:00.000Z",
  updatedAt: "2026-12-11T05:10:00.000Z",
};

test("parseTaskUpdatedView reads a newly created task update time", () => {
  const view = parseTaskUpdatedView(task, workflow);
  assert.equal(view.updatedAt, "2026-12-11T05:10:00.000Z");
  assert.equal(view.createdAt, "2026-12-11T05:10:00.000Z");
  assert.equal(view.status, "pending");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskUpdatedTime(view.updatedAt), "2026-12-11T05:10:00.000Z");
  assert.equal(formatTaskUpdatedStatus(view.status), "Pending");
  assert.equal(formatTaskUpdatedState(view.state), "TASK_CREATED");
  assert.equal(formatTaskUpdatedApproval(view.approvalStatus), "Not requested");
});

test("parseTaskUpdatedView reads the later update time after status changes and workflow advance", () => {
  const advanced = parseTaskUpdatedView(
    {
      ...task,
      status: "in_progress",
      updatedAt: "2026-12-11T05:11:00.000Z",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskUpdatedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.createdAt, "2026-12-11T05:10:00.000Z");
  assert.equal(advanced.updatedAt, "2026-12-11T05:11:00.000Z");
  assert.equal(formatTaskUpdatedTime(advanced.updatedAt), "2026-12-11T05:11:00.000Z");
  assert.equal(formatTaskUpdatedStatus(advanced.status), "In progress");
  assert.equal(formatTaskUpdatedState(advanced.state), "ARCHITECTURE");
  assert.equal(pending.updatedAt, "2026-12-11T05:10:00.000Z");
  assert.equal(formatTaskUpdatedApproval(pending.approvalStatus), "Pending");
});

test("parseTaskUpdatedView reads approved, done, blocked, rejected, and missing-workflow tasks", () => {
  const approved = parseTaskUpdatedView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task last updated approved task",
      status: "done",
      updatedAt: "2026-12-11T05:12:00.000Z",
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
  const sibling = parseTaskUpdatedView(
    {
      ...task,
      id: "task-3",
      title: "Task last updated other task",
      status: "blocked",
      updatedAt: "2026-12-11T05:10:01.000Z",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
    },
  );
  const missing = parseTaskUpdatedView(task, null);
  const rejected = parseTaskUpdatedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.updatedAt, "2026-12-11T05:12:00.000Z");
  assert.equal(formatTaskUpdatedStatus(approved.status), "Done");
  assert.equal(formatTaskUpdatedApproval(approved.approvalStatus), "Approved");
  assert.equal(sibling.updatedAt, "2026-12-11T05:10:01.000Z");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskUpdatedStatus(sibling.status), "Blocked");
  assert.equal(missing.updatedAt, "2026-12-11T05:10:00.000Z");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskUpdatedState(missing.state), "No workflow");
  assert.equal(formatTaskUpdatedApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskUpdatedApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskUpdatedTime("not-a-time"), "not-a-time");
});

test("parseTaskUpdatedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskUpdatedView({ id: "task-1" }, workflow), /invalid/);
});
