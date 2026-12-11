import assert from "node:assert/strict";
import test from "node:test";
import { formatWorkflowIdStatus, parseWorkflowIdStatus } from "./workflowId";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-11T03:00:00.000Z",
  updatedAt: "2026-12-11T03:00:00.000Z",
};

test("parseWorkflowIdStatus reads a created workflow identifier", () => {
  const status = parseWorkflowIdStatus(workflow);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(formatWorkflowIdStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowIdStatus keeps the workflow identifier after the workflow advances", () => {
  const advanced = parseWorkflowIdStatus({
    ...workflow,
    state: "ARCHITECTURE",
  });
  const pending = parseWorkflowIdStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  assert.equal(advanced.workflowId, "workflow-1");
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(pending.workflowId, "workflow-1");
  assert.equal(formatWorkflowIdStatus(pending.approvalStatus), "Pending");
});

test("parseWorkflowIdStatus reads approved, completed, and rejected workflows", () => {
  const approved = parseWorkflowIdStatus({
    ...workflow,
    id: "workflow-2",
    projectId: "project-2",
    taskId: "task-2",
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const completed = parseWorkflowIdStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const rejected = parseWorkflowIdStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.workflowId, "workflow-2");
  assert.equal(approved.taskId, "task-2");
  assert.equal(formatWorkflowIdStatus(approved.approvalStatus), "Approved");
  assert.equal(completed.workflowId, "workflow-1");
  assert.equal(completed.state, "COMPLETED");
  assert.equal(formatWorkflowIdStatus(completed.approvalStatus), "Approved");
  assert.equal(formatWorkflowIdStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowIdStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowIdStatus({ id: "workflow-1" }), /invalid/);
});
