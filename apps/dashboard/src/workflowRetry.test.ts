import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowRetryFlag,
  parseWorkflowRetryStatus,
  toWorkflowRetryStatus,
} from "./workflowRetry";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T18:45:00.000Z",
  updatedAt: "2026-12-10T18:45:00.000Z",
};

test("parseWorkflowRetryStatus reads a workflow with no retries", () => {
  const status = parseWorkflowRetryStatus(sample);
  assert.equal(status.retryCount, 0);
  assert.equal(status.retryLimit, 3);
  assert.equal(status.remainingRetries, 3);
  assert.equal(status.retryAllowed, true);
  assert.equal(formatWorkflowRetryFlag(status.retryAllowed), "Yes");
});

test("parseWorkflowRetryStatus reads a workflow with recorded retries", () => {
  const status = parseWorkflowRetryStatus({ ...sample, retryCount: 1 });
  assert.equal(status.retryCount, 1);
  assert.equal(status.remainingRetries, 2);
  assert.equal(status.retryAllowed, true);
});

test("toWorkflowRetryStatus marks the retry limit as exhausted", () => {
  const status = toWorkflowRetryStatus({
    ...sample,
    state: "TASK_CREATED",
    retryCount: 3,
    humanInterventionRequired: true,
    timedOut: false,
    approvalStatus: "none",
  });
  assert.equal(status.remainingRetries, 0);
  assert.equal(status.retryAllowed, false);
  assert.equal(formatWorkflowRetryFlag(status.humanInterventionRequired), "Yes");
});

test("toWorkflowRetryStatus blocks retry after a timeout", () => {
  const status = toWorkflowRetryStatus({
    ...sample,
    state: "ARCHITECTURE",
    retryCount: 0,
    humanInterventionRequired: true,
    timedOut: true,
    approvalStatus: "none",
  });
  assert.equal(status.retryAllowed, false);
  assert.equal(formatWorkflowRetryFlag(status.timedOut), "Yes");
  assert.equal(formatWorkflowRetryFlag(false), "No");
});

test("parseWorkflowRetryStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowRetryStatus({ id: "workflow-1" }), /invalid/);
});
