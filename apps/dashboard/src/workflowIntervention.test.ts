import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowInterventionFlag,
  formatWorkflowInterventionReason,
  formatWorkflowInterventionState,
  parseWorkflowInterventionStatus,
} from "./workflowIntervention";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T19:05:00.000Z",
  updatedAt: "2026-12-10T19:05:00.000Z",
};

test("parseWorkflowInterventionStatus reads a workflow that does not need intervention", () => {
  const status = parseWorkflowInterventionStatus(sample);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.humanInterventionRequired, false);
  assert.equal(status.reason, "none");
  assert.equal(formatWorkflowInterventionState(status.humanInterventionRequired), "Not required");
  assert.equal(formatWorkflowInterventionReason(status.reason), "None");
  assert.equal(formatWorkflowInterventionFlag(status.humanInterventionRequired), "No");
});

test("parseWorkflowInterventionStatus reads a retry limit intervention", () => {
  const status = parseWorkflowInterventionStatus({
    ...sample,
    retryCount: 3,
    humanInterventionRequired: true,
  });
  assert.equal(status.humanInterventionRequired, true);
  assert.equal(status.reason, "retry_limit");
  assert.equal(formatWorkflowInterventionReason(status.reason), "Retry limit reached");
  assert.equal(formatWorkflowInterventionState(true), "Required");
});

test("parseWorkflowInterventionStatus reads a timed out intervention", () => {
  const status = parseWorkflowInterventionStatus({
    ...sample,
    state: "ARCHITECTURE",
    humanInterventionRequired: true,
    timedOut: true,
  });
  assert.equal(status.reason, "timed_out");
  assert.equal(formatWorkflowInterventionReason(status.reason), "Stage timed out");
  assert.equal(formatWorkflowInterventionFlag(status.timedOut), "Yes");
});

test("parseWorkflowInterventionStatus reads a rejected approval intervention", () => {
  const status = parseWorkflowInterventionStatus({
    ...sample,
    state: "HUMAN_APPROVAL",
    humanInterventionRequired: true,
    approvalStatus: "rejected",
  });
  assert.equal(status.reason, "approval_rejected");
  assert.equal(formatWorkflowInterventionReason(status.reason), "Approval rejected");
});

test("parseWorkflowInterventionStatus reads an intervention without a more specific reason", () => {
  const status = parseWorkflowInterventionStatus({
    ...sample,
    humanInterventionRequired: true,
    retryCount: 1,
  });
  assert.equal(status.reason, "human_intervention");
  assert.equal(formatWorkflowInterventionReason(status.reason), "Human intervention required");
  assert.equal(formatWorkflowInterventionFlag(false), "No");
});

test("parseWorkflowInterventionStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowInterventionStatus({ id: "workflow-1" }), /invalid/);
});
