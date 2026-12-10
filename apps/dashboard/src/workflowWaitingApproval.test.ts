import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowWaitingApprovalFlag,
  formatWorkflowWaitingApprovalState,
  formatWorkflowWaitingApprovalStatus,
  isWaitingForHumanApproval,
  parseWorkflowWaitingApprovalStatus,
} from "./workflowWaitingApproval";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T19:40:00.000Z",
  updatedAt: "2026-12-10T19:40:00.000Z",
};

test("parseWorkflowWaitingApprovalStatus reads a workflow that is not waiting", () => {
  const status = parseWorkflowWaitingApprovalStatus(workflow, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.waiting, false);
  assert.equal(formatWorkflowWaitingApprovalState(status.waiting), "Not waiting");
  assert.equal(formatWorkflowWaitingApprovalFlag(status.waiting), "No");
  assert.equal(formatWorkflowWaitingApprovalStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowWaitingApprovalStatus reads a workflow waiting for human approval", () => {
  const status = parseWorkflowWaitingApprovalStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
  );
  assert.equal(status.state, "HUMAN_APPROVAL");
  assert.equal(status.waiting, true);
  assert.equal(isWaitingForHumanApproval("HUMAN_APPROVAL", "pending"), true);
  assert.equal(formatWorkflowWaitingApprovalState(status.waiting), "Waiting");
  assert.equal(formatWorkflowWaitingApprovalFlag(status.waiting), "Yes");
  assert.equal(formatWorkflowWaitingApprovalStatus(status.approvalStatus), "Pending");
  assert.equal(formatWorkflowWaitingApprovalFlag(status.approvalRequired), "Yes");
});

test("parseWorkflowWaitingApprovalStatus treats approved and rejected workflows as not waiting", () => {
  const approved = parseWorkflowWaitingApprovalStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  const rejected = parseWorkflowWaitingApprovalStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
  );
  assert.equal(approved.waiting, false);
  assert.equal(formatWorkflowWaitingApprovalStatus(approved.approvalStatus), "Approved");
  assert.equal(rejected.waiting, false);
  assert.equal(rejected.approvalRequired, true);
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatWorkflowWaitingApprovalStatus(rejected.approvalStatus), "Rejected");
  assert.equal(isWaitingForHumanApproval("DEPLOYMENT", "approved"), false);
});

test("parseWorkflowWaitingApprovalStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowWaitingApprovalStatus(
        { id: "workflow-1" },
        {
          workflowId: "workflow-1",
          state: "HUMAN_APPROVAL",
          approvalStatus: "pending",
          approvalRequired: true,
        },
      ),
    /invalid/,
  );
});
