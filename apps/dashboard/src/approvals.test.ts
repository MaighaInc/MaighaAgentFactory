import assert from "node:assert/strict";
import test from "node:test";
import {
  approvalControlsEnabled,
  deploymentContinueEnabled,
  parseApproval,
} from "./approvals";

const pending = {
  workflowId: "workflow-1",
  state: "HUMAN_APPROVAL",
  approvalStatus: "pending",
  approvalRequired: true,
};

test("parseApproval accepts an approval record", () => {
  const approval = parseApproval(pending);
  assert.equal(approval.workflowId, "workflow-1");
  assert.equal(approval.approvalStatus, "pending");
  assert.equal(approval.approvalRequired, true);
});

test("parseApproval rejects an invalid approval", () => {
  assert.throws(() => parseApproval({ workflowId: "workflow-1" }), /invalid/);
  assert.throws(
    () => parseApproval({ ...pending, approvalStatus: "waiting" }),
    /invalid/,
  );
});

test("approvalControlsEnabled allows a decision only while approval is waiting", () => {
  assert.equal(approvalControlsEnabled(parseApproval(pending)), true);
  assert.equal(
    approvalControlsEnabled(parseApproval({ ...pending, approvalStatus: "rejected" })),
    true,
  );
  assert.equal(
    approvalControlsEnabled(parseApproval({ ...pending, approvalStatus: "approved", approvalRequired: false })),
    false,
  );
  assert.equal(
    approvalControlsEnabled(
      parseApproval({
        workflowId: "workflow-1",
        state: "TASK_CREATED",
        approvalStatus: "none",
        approvalRequired: false,
      }),
    ),
    false,
  );
});

test("deploymentContinueEnabled allows continuation only after approval", () => {
  assert.equal(deploymentContinueEnabled(parseApproval(pending)), false);
  assert.equal(
    deploymentContinueEnabled(parseApproval({ ...pending, approvalStatus: "approved", approvalRequired: false })),
    true,
  );
  assert.equal(
    deploymentContinueEnabled(
      parseApproval({
        workflowId: "workflow-1",
        state: "COMPLETED",
        approvalStatus: "approved",
        approvalRequired: false,
      }),
    ),
    false,
  );
});
