import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowRetryCount,
  formatWorkflowRetryCountState,
  parseWorkflowRetryCountStatus,
  retryCountState,
} from "./workflowRetryCount";

const sample = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T19:12:00.000Z",
  updatedAt: "2026-12-10T19:12:00.000Z",
};

test("parseWorkflowRetryCountStatus reads an unused retry count", () => {
  const status = parseWorkflowRetryCountStatus(sample);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.retryCount, 0);
  assert.equal(status.retryLimit, 3);
  assert.equal(status.countState, "unused");
  assert.equal(formatWorkflowRetryCountState(status.countState), "Unused");
  assert.equal(formatWorkflowRetryCount(status.retryCount, status.retryLimit), "0 of 3");
});

test("parseWorkflowRetryCountStatus reads a retry count that is in use", () => {
  const status = parseWorkflowRetryCountStatus({ ...sample, retryCount: 1 });
  assert.equal(status.retryCount, 1);
  assert.equal(status.countState, "in_use");
  assert.equal(formatWorkflowRetryCountState(status.countState), "In use");
  assert.equal(formatWorkflowRetryCount(2, 3), "2 of 3");
});

test("parseWorkflowRetryCountStatus reads a retry count at the limit", () => {
  const status = parseWorkflowRetryCountStatus({
    ...sample,
    retryCount: 3,
    humanInterventionRequired: true,
  });
  assert.equal(status.retryCount, 3);
  assert.equal(status.countState, "at_limit");
  assert.equal(formatWorkflowRetryCountState(status.countState), "At limit");
  assert.equal(retryCountState(3), "at_limit");
});

test("retryCountState treats a negative count as unused", () => {
  assert.equal(retryCountState(-1), "unused");
  assert.equal(retryCountState(2), "in_use");
});

test("parseWorkflowRetryCountStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowRetryCountStatus({ id: "workflow-1" }), /invalid/);
});
