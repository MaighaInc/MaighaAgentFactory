import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskDescription,
  formatTaskDescriptionApproval,
  formatTaskDescriptionState,
  formatTaskDescriptionStatus,
  parseTaskDescriptionStatus,
} from "./taskDescription";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task description created task",
  description: "Task description created details",
  status: "pending",
  createdAt: "2026-12-11T04:20:00.000Z",
  updatedAt: "2026-12-11T04:20:00.000Z",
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
  createdAt: "2026-12-11T04:20:00.000Z",
  updatedAt: "2026-12-11T04:20:00.000Z",
};

test("parseTaskDescriptionStatus reads a created task description", () => {
  const status = parseTaskDescriptionStatus(task, workflow);
  assert.equal(status.description, "Task description created details");
  assert.equal(status.title, "Task description created task");
  assert.equal(status.status, "pending");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(formatTaskDescription(status.description), "Task description created details");
  assert.equal(formatTaskDescriptionStatus(status.status), "Pending");
  assert.equal(formatTaskDescriptionState(status.state), "TASK_CREATED");
  assert.equal(formatTaskDescriptionApproval(status.approvalStatus), "Not requested");
});

test("parseTaskDescriptionStatus keeps the description after the workflow advances", () => {
  const advanced = parseTaskDescriptionStatus(task, {
    ...workflow,
    state: "ARCHITECTURE",
  });
  const pending = parseTaskDescriptionStatus(
    { ...task, status: "in_progress" },
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  assert.equal(advanced.description, "Task description created details");
  assert.equal(formatTaskDescriptionState(advanced.state), "ARCHITECTURE");
  assert.equal(pending.description, "Task description created details");
  assert.equal(formatTaskDescriptionStatus(pending.status), "In progress");
  assert.equal(formatTaskDescriptionApproval(pending.approvalStatus), "Pending");
});

test("parseTaskDescriptionStatus reads approved, completed, rejected, empty, and missing-workflow tasks", () => {
  const approved = parseTaskDescriptionStatus(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task description approved task",
      description: "Task description approved details",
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
  const sibling = parseTaskDescriptionStatus(
    {
      ...task,
      id: "task-3",
      title: "Task description other task",
      description: "Task description other details",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
    },
  );
  const missing = parseTaskDescriptionStatus(task, null);
  const empty = parseTaskDescriptionStatus({ ...task, description: "" }, workflow);
  const rejected = parseTaskDescriptionStatus(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.description, "Task description approved details");
  assert.equal(formatTaskDescriptionStatus(approved.status), "Done");
  assert.equal(formatTaskDescriptionApproval(approved.approvalStatus), "Approved");
  assert.equal(sibling.description, "Task description other details");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskDescriptionStatus(sibling.status), "Blocked");
  assert.equal(missing.description, "Task description created details");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskDescriptionState(missing.state), "No workflow");
  assert.equal(formatTaskDescriptionApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskDescription(empty.description), "No description");
  assert.equal(formatTaskDescriptionApproval(rejected.approvalStatus), "Rejected");
});

test("parseTaskDescriptionStatus rejects an invalid payload", () => {
  assert.throws(() => parseTaskDescriptionStatus({ id: "task-1" }, workflow), /invalid/);
});
