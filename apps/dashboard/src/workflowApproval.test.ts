import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowApprovalFlag,
  formatWorkflowApprovalStatus,
  parseWorkflowApprovalStatus,
} from "./workflowApproval";

test("parseWorkflowApprovalStatus reads a workflow that has not requested approval", () => {
  const status = parseWorkflowApprovalStatus({
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.approvalStatus, "none");
  assert.equal(formatWorkflowApprovalStatus(status.approvalStatus), "Not requested");
  assert.equal(formatWorkflowApprovalFlag(status.approvalRequired), "No");
});

test("parseWorkflowApprovalStatus reads a pending approval", () => {
  const status = parseWorkflowApprovalStatus({
    workflowId: "workflow-1",
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
    approvalRequired: true,
  });
  assert.equal(status.state, "HUMAN_APPROVAL");
  assert.equal(formatWorkflowApprovalStatus(status.approvalStatus), "Pending");
  assert.equal(formatWorkflowApprovalFlag(status.approvalRequired), "Yes");
});

test("formatWorkflowApprovalStatus labels approved and rejected decisions", () => {
  assert.equal(formatWorkflowApprovalStatus("approved"), "Approved");
  assert.equal(formatWorkflowApprovalStatus("rejected"), "Rejected");
});

test("parseWorkflowApprovalStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowApprovalStatus({ workflowId: "workflow-1" }), /invalid/);
});

test("parseWorkflowApprovalStatus rejects an unknown approval status", () => {
  assert.throws(
    () =>
      parseWorkflowApprovalStatus({
        workflowId: "workflow-1",
        state: "HUMAN_APPROVAL",
        approvalStatus: "waiting",
        approvalRequired: true,
      }),
    /invalid/,
  );
});
