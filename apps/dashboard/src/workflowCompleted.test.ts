import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowCompletedApproval,
  formatWorkflowCompletedFlag,
  formatWorkflowCompletedState,
  isWorkflowCompleted,
  parseWorkflowCompletedStatus,
} from "./workflowCompleted";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T19:32:00.000Z",
  updatedAt: "2026-12-10T19:32:00.000Z",
};

test("parseWorkflowCompletedStatus reads a workflow that is not completed", () => {
  const status = parseWorkflowCompletedStatus(sample);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.completed, false);
  assert.equal(formatWorkflowCompletedState(status.completed), "Not completed");
  assert.equal(formatWorkflowCompletedFlag(status.completed), "No");
  assert.equal(formatWorkflowCompletedApproval(status.approvalStatus), "Not requested");
});

test("parseWorkflowCompletedStatus reads a workflow waiting at deployment", () => {
  const status = parseWorkflowCompletedStatus({
    ...sample,
    state: "DEPLOYMENT",
    approvalStatus: "approved",
  });
  assert.equal(status.state, "DEPLOYMENT");
  assert.equal(status.completed, false);
  assert.equal(isWorkflowCompleted("DEPLOYMENT"), false);
  assert.equal(formatWorkflowCompletedApproval(status.approvalStatus), "Approved");
});

test("parseWorkflowCompletedStatus reads a completed workflow", () => {
  const status = parseWorkflowCompletedStatus({
    ...sample,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  assert.equal(status.state, "COMPLETED");
  assert.equal(status.completed, true);
  assert.equal(formatWorkflowCompletedState(status.completed), "Completed");
  assert.equal(formatWorkflowCompletedFlag(status.completed), "Yes");
  assert.equal(formatWorkflowCompletedApproval("pending"), "Pending");
  assert.equal(formatWorkflowCompletedApproval("rejected"), "Rejected");
});

test("parseWorkflowCompletedStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowCompletedStatus({ id: "workflow-1" }), /invalid/);
});
