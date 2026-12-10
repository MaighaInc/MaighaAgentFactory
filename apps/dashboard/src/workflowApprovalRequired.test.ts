import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowApprovalRequiredFlag,
  formatWorkflowApprovalRequiredState,
  formatWorkflowApprovalRequiredStatus,
  isWorkflowApprovalRequired,
  parseWorkflowApprovalRequiredStatus,
} from "./workflowApprovalRequired";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T22:43:00.000Z",
  updatedAt: "2026-12-10T22:43:00.000Z",
};

test("parseWorkflowApprovalRequiredStatus reads a workflow that does not require approval", () => {
  const status = parseWorkflowApprovalRequiredStatus(workflow, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.required, false);
  assert.equal(formatWorkflowApprovalRequiredState(status.required), "Not required");
  assert.equal(formatWorkflowApprovalRequiredFlag(status.required), "No");
  assert.equal(formatWorkflowApprovalRequiredStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowApprovalRequiredStatus reads a pending workflow as requiring approval", () => {
  const status = parseWorkflowApprovalRequiredStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
  );
  assert.equal(status.required, true);
  assert.equal(isWorkflowApprovalRequired(true), true);
  assert.equal(formatWorkflowApprovalRequiredState(status.required), "Required");
  assert.equal(formatWorkflowApprovalRequiredFlag(status.required), "Yes");
  assert.equal(formatWorkflowApprovalRequiredStatus(status.approvalStatus), "Pending");
});

test("parseWorkflowApprovalRequiredStatus reads a rejected workflow as requiring approval", () => {
  const status = parseWorkflowApprovalRequiredStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
  );
  assert.equal(status.state, "HUMAN_APPROVAL");
  assert.equal(status.required, true);
  assert.equal(status.humanInterventionRequired, true);
  assert.equal(formatWorkflowApprovalRequiredStatus(status.approvalStatus), "Rejected");
  assert.equal(formatWorkflowApprovalRequiredFlag(status.approvalRequired), "Yes");
});

test("parseWorkflowApprovalRequiredStatus reads approved and completed workflows as not requiring approval", () => {
  const approved = parseWorkflowApprovalRequiredStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  const completed = parseWorkflowApprovalRequiredStatus(
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  assert.equal(approved.required, false);
  assert.equal(isWorkflowApprovalRequired(false), false);
  assert.equal(formatWorkflowApprovalRequiredStatus(approved.approvalStatus), "Approved");
  assert.equal(completed.required, false);
  assert.equal(completed.state, "COMPLETED");
});

test("parseWorkflowApprovalRequiredStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowApprovalRequiredStatus(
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
