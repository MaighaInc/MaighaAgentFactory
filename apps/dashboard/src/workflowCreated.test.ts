import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWorkflowCreatedStatus,
  formatWorkflowCreatedTime,
  parseWorkflowCreatedStatus,
} from "./workflowCreated";

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T23:39:00.000Z",
  updatedAt: "2026-12-10T23:39:00.000Z",
};

test("parseWorkflowCreatedStatus reads a created workflow time", () => {
  const status = parseWorkflowCreatedStatus(workflow);
  assert.equal(status.workflowId, "workflow-1");
  assert.equal(status.projectId, "project-1");
  assert.equal(status.taskId, "task-1");
  assert.equal(status.state, "TASK_CREATED");
  assert.equal(status.createdAt, "2026-12-10T23:39:00.000Z");
  assert.equal(formatWorkflowCreatedTime(status.createdAt), "2026-12-10T23:39:00.000Z");
  assert.equal(formatWorkflowCreatedStatus(status.approvalStatus), "Not requested");
});

test("parseWorkflowCreatedStatus keeps the created time after the workflow advances", () => {
  const advanced = parseWorkflowCreatedStatus({
    ...workflow,
    state: "ARCHITECTURE",
    updatedAt: "2026-12-10T23:40:00.000Z",
  });
  const pending = parseWorkflowCreatedStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
    updatedAt: "2026-12-10T23:41:00.000Z",
  });
  assert.equal(advanced.createdAt, "2026-12-10T23:39:00.000Z");
  assert.equal(advanced.updatedAt, "2026-12-10T23:40:00.000Z");
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(pending.state, "HUMAN_APPROVAL");
  assert.equal(formatWorkflowCreatedStatus(pending.approvalStatus), "Pending");
  assert.equal(formatWorkflowCreatedTime(pending.createdAt), "2026-12-10T23:39:00.000Z");
});

test("parseWorkflowCreatedStatus reads approved, completed, and rejected workflows", () => {
  const approved = parseWorkflowCreatedStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const completed = parseWorkflowCreatedStatus({
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
    updatedAt: "2026-12-10T23:42:00.000Z",
  });
  const rejected = parseWorkflowCreatedStatus({
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(formatWorkflowCreatedStatus(approved.approvalStatus), "Approved");
  assert.equal(completed.state, "COMPLETED");
  assert.equal(completed.createdAt, "2026-12-10T23:39:00.000Z");
  assert.equal(formatWorkflowCreatedStatus(completed.approvalStatus), "Approved");
  assert.equal(formatWorkflowCreatedStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatWorkflowCreatedTime("not-a-time"), "not-a-time");
});

test("parseWorkflowCreatedStatus rejects an invalid payload", () => {
  assert.throws(() => parseWorkflowCreatedStatus({ id: "workflow-1" }), /invalid/);
});
