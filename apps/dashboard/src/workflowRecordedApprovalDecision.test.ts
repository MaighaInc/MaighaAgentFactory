import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowRecordedApprovalDecisionFlag,
  formatWorkflowRecordedApprovalDecisionState,
  formatWorkflowRecordedApprovalDecisionStatus,
  hasRecordedWorkflowApprovalDecision,
  parseWorkflowRecordedApprovalDecisionStatus,
} from "./workflowRecordedApprovalDecision";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T23:00:00.000Z",
  updatedAt: "2026-12-10T23:00:00.000Z",
};

test("parseWorkflowRecordedApprovalDecisionStatus reads a workflow with no recorded decision", () => {
  const status = parseWorkflowRecordedApprovalDecisionStatus(workflow, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.recorded, false);
  assert.equal(hasRecordedWorkflowApprovalDecision("none"), false);
  assert.equal(formatWorkflowRecordedApprovalDecisionState(status.recorded), "No decision");
  assert.equal(formatWorkflowRecordedApprovalDecisionFlag(status.recorded), "No");
  assert.equal(formatWorkflowRecordedApprovalDecisionStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowRecordedApprovalDecisionStatus reads an advanced workflow with no recorded decision", () => {
  const status = parseWorkflowRecordedApprovalDecisionStatus(
    { ...workflow, state: "ARCHITECTURE" },
    {
      workflowId: "workflow-1",
      state: "ARCHITECTURE",
      approvalStatus: "none",
      approvalRequired: false,
    },
  );
  assert.equal(status.state, "ARCHITECTURE");
  assert.equal(status.recorded, false);
  assert.equal(formatWorkflowRecordedApprovalDecisionState(status.recorded), "No decision");
});

test("parseWorkflowRecordedApprovalDecisionStatus reads pending, approved, and rejected workflows as recorded", () => {
  const pending = parseWorkflowRecordedApprovalDecisionStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
  );
  const approved = parseWorkflowRecordedApprovalDecisionStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  const rejected = parseWorkflowRecordedApprovalDecisionStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
  );
  const completed = parseWorkflowRecordedApprovalDecisionStatus(
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  assert.equal(pending.recorded, true);
  assert.equal(hasRecordedWorkflowApprovalDecision("pending"), true);
  assert.equal(formatWorkflowRecordedApprovalDecisionState(pending.recorded), "Decision recorded");
  assert.equal(formatWorkflowRecordedApprovalDecisionFlag(pending.recorded), "Yes");
  assert.equal(formatWorkflowRecordedApprovalDecisionStatus(pending.approvalStatus), "Pending");
  assert.equal(approved.recorded, true);
  assert.equal(hasRecordedWorkflowApprovalDecision("approved"), true);
  assert.equal(formatWorkflowRecordedApprovalDecisionStatus(approved.approvalStatus), "Approved");
  assert.equal(rejected.recorded, true);
  assert.equal(hasRecordedWorkflowApprovalDecision("rejected"), true);
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatWorkflowRecordedApprovalDecisionStatus(rejected.approvalStatus), "Rejected");
  assert.equal(completed.recorded, true);
  assert.equal(completed.state, "COMPLETED");
});

test("parseWorkflowRecordedApprovalDecisionStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowRecordedApprovalDecisionStatus(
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
