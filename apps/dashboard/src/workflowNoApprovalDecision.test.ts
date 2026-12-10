import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowNoApprovalDecisionFlag,
  formatWorkflowNoApprovalDecisionState,
  formatWorkflowNoApprovalDecisionStatus,
  hasNoWorkflowApprovalDecision,
  parseWorkflowNoApprovalDecisionStatus,
} from "./workflowNoApprovalDecision";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T22:53:00.000Z",
  updatedAt: "2026-12-10T22:53:00.000Z",
};

test("parseWorkflowNoApprovalDecisionStatus reads a workflow with no approval decision", () => {
  const status = parseWorkflowNoApprovalDecisionStatus(workflow, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.noDecision, true);
  assert.equal(hasNoWorkflowApprovalDecision("none"), true);
  assert.equal(formatWorkflowNoApprovalDecisionState(status.noDecision), "No decision");
  assert.equal(formatWorkflowNoApprovalDecisionFlag(status.noDecision), "Yes");
  assert.equal(formatWorkflowNoApprovalDecisionStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowNoApprovalDecisionStatus reads an advanced workflow with no approval decision", () => {
  const status = parseWorkflowNoApprovalDecisionStatus(
    { ...workflow, state: "ARCHITECTURE" },
    {
      workflowId: "workflow-1",
      state: "ARCHITECTURE",
      approvalStatus: "none",
      approvalRequired: false,
    },
  );
  assert.equal(status.state, "ARCHITECTURE");
  assert.equal(status.noDecision, true);
  assert.equal(formatWorkflowNoApprovalDecisionState(status.noDecision), "No decision");
});

test("parseWorkflowNoApprovalDecisionStatus reads pending, approved, and rejected workflows as decided", () => {
  const pending = parseWorkflowNoApprovalDecisionStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
  );
  const approved = parseWorkflowNoApprovalDecisionStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  const rejected = parseWorkflowNoApprovalDecisionStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
  );
  const completed = parseWorkflowNoApprovalDecisionStatus(
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  assert.equal(pending.noDecision, false);
  assert.equal(hasNoWorkflowApprovalDecision("pending"), false);
  assert.equal(formatWorkflowNoApprovalDecisionState(pending.noDecision), "Decision recorded");
  assert.equal(formatWorkflowNoApprovalDecisionFlag(pending.noDecision), "No");
  assert.equal(formatWorkflowNoApprovalDecisionStatus(pending.approvalStatus), "Pending");
  assert.equal(approved.noDecision, false);
  assert.equal(formatWorkflowNoApprovalDecisionStatus(approved.approvalStatus), "Approved");
  assert.equal(rejected.noDecision, false);
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatWorkflowNoApprovalDecisionStatus(rejected.approvalStatus), "Rejected");
  assert.equal(completed.noDecision, false);
  assert.equal(completed.state, "COMPLETED");
});

test("parseWorkflowNoApprovalDecisionStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowNoApprovalDecisionStatus(
        { id: "workflow-1" },
        {
          workflowId: "workflow-1",
          state: "TASK_CREATED",
          approvalStatus: "none",
          approvalRequired: false,
        },
      ),
    /invalid/,
  );
});
