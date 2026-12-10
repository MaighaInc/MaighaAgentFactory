import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowRejectedFlag,
  formatWorkflowRejectedState,
  formatWorkflowRejectedStatus,
  isWorkflowRejected,
  parseWorkflowRejectedStatus,
} from "./workflowRejected";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T22:36:00.000Z",
  updatedAt: "2026-12-10T22:36:00.000Z",
};

test("parseWorkflowRejectedStatus reads a workflow that has not been rejected", () => {
  const status = parseWorkflowRejectedStatus(workflow, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.rejected, false);
  assert.equal(formatWorkflowRejectedState(status.rejected), "Not rejected");
  assert.equal(formatWorkflowRejectedFlag(status.rejected), "No");
  assert.equal(formatWorkflowRejectedStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowRejectedStatus reads a pending workflow as not rejected", () => {
  const status = parseWorkflowRejectedStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      approvalRequired: true,
    },
  );
  assert.equal(status.rejected, false);
  assert.equal(isWorkflowRejected("pending"), false);
  assert.equal(formatWorkflowRejectedStatus(status.approvalStatus), "Pending");
  assert.equal(formatWorkflowRejectedFlag(status.approvalRequired), "Yes");
});

test("parseWorkflowRejectedStatus reads a rejected workflow", () => {
  const status = parseWorkflowRejectedStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      approvalRequired: true,
    },
  );
  assert.equal(status.state, "HUMAN_APPROVAL");
  assert.equal(status.rejected, true);
  assert.equal(isWorkflowRejected("rejected"), true);
  assert.equal(status.humanInterventionRequired, true);
  assert.equal(formatWorkflowRejectedState(status.rejected), "Rejected");
  assert.equal(formatWorkflowRejectedFlag(status.rejected), "Yes");
  assert.equal(formatWorkflowRejectedStatus(status.approvalStatus), "Rejected");
});

test("parseWorkflowRejectedStatus reads approved and completed workflows as not rejected", () => {
  const approved = parseWorkflowRejectedStatus(
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  const completed = parseWorkflowRejectedStatus(
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      approvalStatus: "approved",
      approvalRequired: false,
    },
  );
  assert.equal(approved.rejected, false);
  assert.equal(formatWorkflowRejectedStatus(approved.approvalStatus), "Approved");
  assert.equal(completed.rejected, false);
  assert.equal(completed.state, "COMPLETED");
});

test("parseWorkflowRejectedStatus rejects an invalid payload", () => {
  assert.throws(
    () =>
      parseWorkflowRejectedStatus(
        { id: "workflow-1" },
        {
          workflowId: "workflow-1",
          state: "HUMAN_APPROVAL",
          approvalStatus: "rejected",
          approvalRequired: true,
        },
      ),
    /invalid/,
  );
});
