import assert from "node:assert/strict";
import test from "node:test";
import { parseWorkflowCanAdvanceStatus } from "./workflowCanAdvance";
import {
  formatWorkflowBlockedAdvanceFlag,
  formatWorkflowBlockedAdvanceNextState,
  formatWorkflowBlockedAdvanceReason,
  formatWorkflowBlockedAdvanceState,
  formatWorkflowBlockedAdvanceStatus,
  toWorkflowBlockedAdvanceStatus,
} from "./workflowBlockedAdvance";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T23:22:00.000Z",
  updatedAt: "2026-12-10T23:22:00.000Z",
};

const timeout = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-10T23:22:00.000Z",
  timedOut: false,
  humanInterventionRequired: false,
  elapsedMs: 10,
  timeoutMs: 300000,
};

function blockedFrom(
  workflowValue: unknown,
  approvalValue: unknown,
  dependencyValue: unknown,
  timeoutValue: unknown,
) {
  return toWorkflowBlockedAdvanceStatus(
    parseWorkflowCanAdvanceStatus(workflowValue, approvalValue, dependencyValue, timeoutValue),
  );
}

test("toWorkflowBlockedAdvanceStatus reads a created workflow that is not blocked", () => {
  const status = blockedFrom(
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
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.blocked, false);
  assert.equal(status.nextState, "ARCHITECTURE");
  assert.equal(formatWorkflowBlockedAdvanceState(status.blocked), "Not blocked");
  assert.equal(formatWorkflowBlockedAdvanceFlag(status.blocked), "No");
  assert.equal(formatWorkflowBlockedAdvanceReason(status.blocked, status.reason), "Not blocked");
  assert.equal(formatWorkflowBlockedAdvanceStatus(status.approvalStatus), "Not requested");
});

test("toWorkflowBlockedAdvanceStatus reads pending and rejected workflows as blocked by approval", () => {
  const pending = blockedFrom(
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
  const rejected = blockedFrom(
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
  assert.equal(pending.blocked, true);
  assert.equal(pending.reason, "approval_required");
  assert.equal(formatWorkflowBlockedAdvanceState(pending.blocked), "Blocked");
  assert.equal(formatWorkflowBlockedAdvanceFlag(pending.blocked), "Yes");
  assert.equal(formatWorkflowBlockedAdvanceReason(pending.blocked, pending.reason), "Approval required");
  assert.equal(formatWorkflowBlockedAdvanceStatus(pending.approvalStatus), "Pending");
  assert.equal(rejected.blocked, true);
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatWorkflowBlockedAdvanceStatus(rejected.approvalStatus), "Rejected");
});

test("toWorkflowBlockedAdvanceStatus reads approved and deployment workflows as not blocked", () => {
  const approved = blockedFrom(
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
  const deployment = blockedFrom(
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
  assert.equal(approved.blocked, false);
  assert.equal(approved.nextState, "DEPLOYMENT");
  assert.equal(formatWorkflowBlockedAdvanceStatus(approved.approvalStatus), "Approved");
  assert.equal(deployment.blocked, false);
  assert.equal(formatWorkflowBlockedAdvanceNextState(deployment.nextState), "COMPLETED");
});

test("toWorkflowBlockedAdvanceStatus reads completed and timed-out workflows as blocked", () => {
  const completed = blockedFrom(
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
  const timedOut = blockedFrom(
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
  assert.equal(completed.blocked, true);
  assert.equal(completed.reason, "completed");
  assert.equal(formatWorkflowBlockedAdvanceNextState(completed.nextState), "None");
  assert.equal(formatWorkflowBlockedAdvanceReason(completed.blocked, completed.reason), "Completed");
  assert.equal(timedOut.blocked, true);
  assert.equal(timedOut.reason, "timed_out");
  assert.equal(timedOut.timedOut, true);
  assert.equal(formatWorkflowBlockedAdvanceReason(timedOut.blocked, timedOut.reason), "Stage timed out");
});

test("parseWorkflowCanAdvanceStatus rejects an invalid payload used for blocked advance", () => {
  assert.throws(
    () =>
      blockedFrom(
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
