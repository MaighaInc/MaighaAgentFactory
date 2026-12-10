import assert from "node:assert/strict";
import test from "node:test";
import {
  canWorkflowAdvance,
  formatWorkflowCanAdvanceFlag,
  formatWorkflowCanAdvanceNextState,
  formatWorkflowCanAdvanceReason,
  formatWorkflowCanAdvanceState,
  formatWorkflowCanAdvanceStatus,
  parseWorkflowCanAdvanceStatus,
  workflowCanAdvanceReason,
} from "./workflowCanAdvance";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T23:11:00.000Z",
  updatedAt: "2026-12-10T23:11:00.000Z",
};

const timeout = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-10T23:11:00.000Z",
  timedOut: false,
  humanInterventionRequired: false,
  elapsedMs: 10,
  timeoutMs: 300000,
};

test("parseWorkflowCanAdvanceStatus reads a created workflow that can advance", () => {
  const status = parseWorkflowCanAdvanceStatus(
    workflow,
    {
      workflowId: "workflow-1",
      state: "TASK_CREATED",
      approvalStatus: "none",
      approvalRequired: false,
    },
    {
      workflowId: "workflow-1",
      state: "TASK_CREATED",
      dependsOn: null,
      nextState: "ARCHITECTURE",
    },
    timeout,
  );
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.nextState, "ARCHITECTURE");
  assert.equal(status.canAdvance, true);
  assert.equal(status.reason, "ready");
  assert.equal(formatWorkflowCanAdvanceState(status.canAdvance), "Can advance");
  assert.equal(formatWorkflowCanAdvanceFlag(status.canAdvance), "Yes");
  assert.equal(formatWorkflowCanAdvanceReason(status.reason), "Ready to advance");
  assert.equal(formatWorkflowCanAdvanceStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowCanAdvanceStatus reads pending and rejected workflows as blocked by approval", () => {
  const pending = parseWorkflowCanAdvanceStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      dependsOn: "CONTAINER_TEST",
      nextState: "DEPLOYMENT",
    },
    { ...timeout, state: "HUMAN_APPROVAL" },
  );
  const rejected = parseWorkflowCanAdvanceStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      dependsOn: "CONTAINER_TEST",
      nextState: "DEPLOYMENT",
    },
    { ...timeout, state: "HUMAN_APPROVAL", humanInterventionRequired: true },
  );
  assert.equal(pending.canAdvance, false);
  assert.equal(pending.reason, "approval_required");
  assert.equal(formatWorkflowCanAdvanceReason(pending.reason), "Approval required");
  assert.equal(formatWorkflowCanAdvanceStatus(pending.approvalStatus), "Pending");
  assert.equal(rejected.canAdvance, false);
  assert.equal(rejected.reason, "approval_required");
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatWorkflowCanAdvanceStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowCanAdvanceStatus reads approved and deployment workflows that can advance", () => {
  const approved = parseWorkflowCanAdvanceStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      dependsOn: "CONTAINER_TEST",
      nextState: "DEPLOYMENT",
    },
    { ...timeout, state: "HUMAN_APPROVAL" },
  );
  const deployment = parseWorkflowCanAdvanceStatus(
    { ...workflow, state: "DEPLOYMENT", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "DEPLOYMENT",
      approvalStatus: "approved",
      approvalRequired: false,
    },
    {
      workflowId: "workflow-1",
      state: "DEPLOYMENT",
      dependsOn: "HUMAN_APPROVAL",
      nextState: "COMPLETED",
    },
    { ...timeout, state: "DEPLOYMENT" },
  );
  assert.equal(approved.canAdvance, true);
  assert.equal(approved.nextState, "DEPLOYMENT");
  assert.equal(formatWorkflowCanAdvanceStatus(approved.approvalStatus), "Approved");
  assert.equal(deployment.canAdvance, true);
  assert.equal(formatWorkflowCanAdvanceNextState(deployment.nextState), "COMPLETED");
});

test("parseWorkflowCanAdvanceStatus reads completed and timed-out workflows as unable to advance", () => {
  const completed = parseWorkflowCanAdvanceStatus(
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      approvalStatus: "approved",
      approvalRequired: false,
    },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      dependsOn: "DEPLOYMENT",
      nextState: null,
    },
    { ...timeout, state: "COMPLETED" },
  );
  const timedOut = parseWorkflowCanAdvanceStatus(
    { ...workflow, timedOut: true, humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "TASK_CREATED",
      approvalStatus: "none",
      approvalRequired: false,
    },
    {
      workflowId: "workflow-1",
      state: "TASK_CREATED",
      dependsOn: null,
      nextState: "ARCHITECTURE",
    },
    { ...timeout, timedOut: true, humanInterventionRequired: true },
  );
  assert.equal(completed.canAdvance, false);
  assert.equal(completed.reason, "completed");
  assert.equal(formatWorkflowCanAdvanceNextState(completed.nextState), "None");
  assert.equal(formatWorkflowCanAdvanceReason(completed.reason), "Completed");
  assert.equal(timedOut.canAdvance, false);
  assert.equal(timedOut.reason, "timed_out");
  assert.equal(timedOut.timedOut, true);
  assert.equal(formatWorkflowCanAdvanceReason(timedOut.reason), "Stage timed out");
  assert.equal(canWorkflowAdvance("TASK_CREATED", "ARCHITECTURE", "none", false), true);
  assert.equal(workflowCanAdvanceReason("HUMAN_APPROVAL", "DEPLOYMENT", "pending", false), "approval_required");
});

test("parseWorkflowCanAdvanceStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowCanAdvanceStatus(
        { id: "workflow-1" },
        {
          workflowId: "workflow-1",
          state: "TASK_CREATED",
          approvalStatus: "none",
          approvalRequired: false,
        },
        {
          workflowId: "workflow-1",
          state: "TASK_CREATED",
          dependsOn: null,
          nextState: "ARCHITECTURE",
        },
        timeout,
      ),
    /invalid/,
  );
});
