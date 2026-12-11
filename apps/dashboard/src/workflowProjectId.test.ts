import assert from "node:assert/strict";
import test from "node:test";
import { formatWorkflowProjectIdStatus, parseWorkflowProjectIdStatus } from "./workflowProjectId";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-11T03:30:00.000Z",
  updatedAt: "2026-12-11T03:30:00.000Z",
};

test("parseWorkflowProjectIdStatus reads a created task project identifier", () => {
  const status = parseWorkflowProjectIdStatus(workflow);
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(formatWorkflowProjectIdStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowProjectIdStatus keeps the project identifier after the workflow advances", () => {
  const advanced = parseWorkflowProjectIdStatus({
    ...workflow,
    state: "ARCHITECTURE",
  });
  const pending = parseWorkflowProjectIdStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.projectId, "project-1");
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(pending.projectId, "project-1");
  assert.equal(formatWorkflowProjectIdStatus(pending.approvalStatus), "Pending");
});

test("parseWorkflowProjectIdStatus reads approved, completed, and rejected workflows", () => {
  const approved = parseWorkflowProjectIdStatus({
    ...workflow,
    id: "workflow-2",
    projectId: "project-2",
    taskId: "task-2",
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const sibling = parseWorkflowProjectIdStatus({
    ...workflow,
    id: "workflow-3",
    taskId: "task-3",
  });
  const completed = parseWorkflowProjectIdStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const rejected = parseWorkflowProjectIdStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.projectId, "project-2");
  assert.equal(approved.taskId, "task-2");
  assert.equal(formatWorkflowProjectIdStatus(approved.approvalStatus), "Approved");
  assert.equal(sibling.projectId, "project-1");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(completed.projectId, "project-1");
  assert.equal(completed.state, "COMPLETED");
  assert.equal(formatWorkflowProjectIdStatus(completed.approvalStatus), "Approved");
  assert.equal(formatWorkflowProjectIdStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowProjectIdStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowProjectIdStatus({ id: "workflow-1" }), /invalid/);
});
