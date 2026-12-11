import assert from "node:assert/strict";
import test from "node:test";
import { formatWorkflowTaskIdStatus, parseWorkflowTaskIdStatus } from "./workflowTaskId";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-11T03:40:00.000Z",
  updatedAt: "2026-12-11T03:40:00.000Z",
};

test("parseWorkflowTaskIdStatus reads a created task identifier", () => {
  const status = parseWorkflowTaskIdStatus(workflow);
  assert.equal(status.taskId, "task-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(formatWorkflowTaskIdStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowTaskIdStatus keeps the task identifier after the workflow advances", () => {
  const advanced = parseWorkflowTaskIdStatus({
    ...workflow,
    state: "ARCHITECTURE",
  });
  const pending = parseWorkflowTaskIdStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.taskId, "task-1");
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(pending.taskId, "task-1");
  assert.equal(formatWorkflowTaskIdStatus(pending.approvalStatus), "Pending");
});

test("parseWorkflowTaskIdStatus reads approved, completed, and rejected workflows", () => {
  const approved = parseWorkflowTaskIdStatus({
    ...workflow,
    id: "workflow-2",
    projectId: "project-2",
    taskId: "task-2",
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const sibling = parseWorkflowTaskIdStatus({
    ...workflow,
    id: "workflow-3",
    taskId: "task-3",
  });
  const completed = parseWorkflowTaskIdStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const rejected = parseWorkflowTaskIdStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.taskId, "task-2");
  assert.equal(approved.projectId, "project-2");
  assert.equal(formatWorkflowTaskIdStatus(approved.approvalStatus), "Approved");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.projectId, "project-1");
  assert.equal(completed.taskId, "task-1");
  assert.equal(completed.state, "COMPLETED");
  assert.equal(formatWorkflowTaskIdStatus(completed.approvalStatus), "Approved");
  assert.equal(formatWorkflowTaskIdStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowTaskIdStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowTaskIdStatus({ id: "workflow-1" }), /invalid/);
});
