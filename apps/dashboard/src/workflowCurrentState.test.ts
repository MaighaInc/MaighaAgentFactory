import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowCurrentStateStatus,
  formatWorkflowCurrentStateStep,
  formatWorkflowCurrentStateUpdated,
  parseWorkflowCurrentStateStatus,
} from "./workflowCurrentState";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T23:32:00.000Z",
  updatedAt: "2026-12-10T23:32:00.000Z",
};

test("parseWorkflowCurrentStateStatus reads a created workflow state", () => {
  const status = parseWorkflowCurrentStateStatus(workflow);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.step, 1);
  assert.equal(status.totalSteps, 9);
  assert.equal(formatWorkflowCurrentStateStep(status.step, status.totalSteps), "1 of 9");
  assert.equal(formatWorkflowCurrentStateStatus(status.approvalStatus), "Not requested");
  assert.equal(formatWorkflowCurrentStateUpdated(status.updatedAt), "2026-12-10T23:32:00.000Z");
});

test("parseWorkflowCurrentStateStatus reads advanced and approval states", () => {
  const advanced = parseWorkflowCurrentStateStatus({ ...workflow, state: "ARCHITECTURE" });
  const pending = parseWorkflowCurrentStateStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const approved = parseWorkflowCurrentStateStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const deployment = parseWorkflowCurrentStateStatus({
    ...workflow,
    state: "DEPLOYMENT",
    approvalStatus: "approved",
  });
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(formatWorkflowCurrentStateStep(advanced.step, advanced.totalSteps), "2 of 9");
  assert.equal(pending.state, "HUMAN_APPROVAL");
  assert.equal(formatWorkflowCurrentStateStep(pending.step, pending.totalSteps), "7 of 9");
  assert.equal(formatWorkflowCurrentStateStatus(pending.approvalStatus), "Pending");
  assert.equal(formatWorkflowCurrentStateStatus(approved.approvalStatus), "Approved");
  assert.equal(deployment.state, "DEPLOYMENT");
  assert.equal(formatWorkflowCurrentStateStep(deployment.step, deployment.totalSteps), "8 of 9");
});

test("parseWorkflowCurrentStateStatus reads a completed workflow state", () => {
  const completed = parseWorkflowCurrentStateStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const rejected = parseWorkflowCurrentStateStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(completed.state, "COMPLETED");
  assert.equal(formatWorkflowCurrentStateStep(completed.step, completed.totalSteps), "9 of 9");
  assert.equal(formatWorkflowCurrentStateStatus(completed.approvalStatus), "Approved");
  assert.equal(rejected.state, "HUMAN_APPROVAL");
  assert.equal(formatWorkflowCurrentStateStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowCurrentStateStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowCurrentStateStatus({ id: "workflow-1" }), /invalid/);
});
