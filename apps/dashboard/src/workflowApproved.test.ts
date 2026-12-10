import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowApprovedFlag,
  formatWorkflowApprovedState,
  formatWorkflowApprovedStatus,
  isWorkflowApproved,
  parseWorkflowApprovedStatus,
} from "./workflowApproved";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T19:49:00.000Z",
  updatedAt: "2026-12-10T19:49:00.000Z",
};

test("parseWorkflowApprovedStatus reads a workflow that has not been approved", () => {
  const status = parseWorkflowApprovedStatus(workflow, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.approved, false);
  assert.equal(formatWorkflowApprovedState(status.approved), "Not approved");
  assert.equal(formatWorkflowApprovedFlag(status.approved), "No");
  assert.equal(formatWorkflowApprovedStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowApprovedStatus reads a pending workflow as not approved", () => {
  const status = parseWorkflowApprovedStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
  );
  assert.equal(status.approved, false);
  assert.equal(isWorkflowApproved("pending"), false);
  assert.equal(formatWorkflowApprovedStatus(status.approvalStatus), "Pending");
  assert.equal(formatWorkflowApprovedFlag(status.approvalRequired), "Yes");
});

test("parseWorkflowApprovedStatus reads an approved workflow", () => {
  const status = parseWorkflowApprovedStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  assert.equal(status.state, "HUMAN_APPROVAL");
  assert.equal(status.approved, true);
  assert.equal(isWorkflowApproved("approved"), true);
  assert.equal(formatWorkflowApprovedState(status.approved), "Approved");
  assert.equal(formatWorkflowApprovedFlag(status.approved), "Yes");
  assert.equal(formatWorkflowApprovedStatus(status.approvalStatus), "Approved");
});

test("parseWorkflowApprovedStatus reads a completed approved workflow and a rejected workflow", () => {
  const completed = parseWorkflowApprovedStatus(
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  const rejected = parseWorkflowApprovedStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
  );
  assert.equal(completed.approved, true);
  assert.equal(completed.state, "COMPLETED");
  assert.equal(rejected.approved, false);
  assert.equal(rejected.humanInterventionRequired, true);
  assert.equal(formatWorkflowApprovedStatus(rejected.approvalStatus), "Rejected");
});

test("parseWorkflowApprovedStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowApprovedStatus(
        { id: "workflow-1" },
        {
          workflowId: "workflow-1",
          state: "HUMAN_APPROVAL",
          approvalStatus: "approved",
          approvalRequired: false,
        },
      ),
    /invalid/,
  );
});
